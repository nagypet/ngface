/*
 * Copyright 2020-2025 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Ngface} from '../../ngface-models';
import {NgfaceWidgetFactory} from '../ngface-widget-factory';
import {GenericValueSetItem} from '../types';
import {GenericAutocompleteRequest, GenericAutocompleteValueSetChangeEvent, NgfaceGenericAutocompleteComponent} from './ngface-generic-autocomplete.component';

describe('NgfaceGenericAutocompleteComponent', () =>
{
  let fixture: ComponentFixture<NgfaceGenericAutocompleteComponent>;

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(NgfaceGenericAutocompleteComponent);
  });


  function render(texts: string[]): void
  {
    const widget = NgfaceWidgetFactory.createRemoteGenericAutocomplete({
      id: 'widget',
      valueSet: {remote: true, truncated: false, values: texts.map(text => ({value: {id: text, type: '', texts: [text]} as unknown as Ngface.AbstractOption, selected: true}))}
    });
    fixture.componentRef.setInput('multiselect', true);
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {widget}});
    fixture.componentRef.setInput('widgetid', 'widget');
    fixture.detectChanges();
  }


  function isMasterCheckBoxEnabled(): boolean
  {
    return fixture.componentInstance.isCheckBoxEnabled({
      masterSelect: true, id: '', value: {} as Ngface.AbstractOption, selected: true, selectable: true
    });
  }


  it('should create', () =>
  {
    expect(fixture.componentInstance).toBeTruthy();
  });


  it('should enable the master checkbox only if there are options', () =>
  {
    render([]);
    expect(isMasterCheckBoxEnabled()).toBe(false);

    render(['one']);
    expect(isMasterCheckBoxEnabled()).toBe(true);
  });


  it('should not subscribe to the options when checking the master checkbox', () =>
  {
    render(['one']);
    const options$ = (fixture.componentInstance as any).valueSetProvider._filteredOptions$;
    const countObservers = options$.observers.length;

    isMasterCheckBoxEnabled();

    expect(options$.observers.length).toBe(countObservers);
  });


  it('should display the master checkbox already at the first time', () =>
  {
    render(['one']);

    const options = (fixture.componentInstance as any).valueSetProvider._filteredOptions$.value as GenericValueSetItem[];
    expect(options.map(option => option.masterSelect)).toEqual([true, false]);
  });


  it('should display the initial value and search for its text', () =>
  {
    const widget = NgfaceWidgetFactory.createRemoteGenericAutocomplete({
      id: 'widget', value: {id: '1', type: '', texts: ['Company', 'Address']} as unknown as Ngface.AbstractOption
    });
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {widget}});
    fixture.componentRef.setInput('widgetid', 'widget');
    fixture.detectChanges();
    let request: GenericAutocompleteRequest | undefined;
    fixture.componentInstance.onAutocompleteRequest.subscribe(event => request = event);

    fixture.nativeElement.querySelector('input').click();

    expect(fixture.componentInstance.displayValue(fixture.componentInstance.formControl.value)).toBe('Company');
    expect(request?.searchText).toBe('Company');
  });


  it('should search for the text of the selected option', () =>
  {
    render(['one']);
    let request: GenericAutocompleteRequest | undefined;
    fixture.componentInstance.onAutocompleteRequest.subscribe(event => request = event);
    fixture.componentInstance.formControl.setValue({id: 'one', texts: ['one']});

    fixture.nativeElement.querySelector('input').click();

    expect(request?.searchText).toBe('one');
  });


  describe('in single-select mode', () =>
  {
    // Two companies with the same name
    const first = {id: '1', type: '', texts: ['Company', 'Budapest']} as unknown as Ngface.AbstractOption;
    const second = {id: '2', type: '', texts: ['Company', 'Szeged']} as unknown as Ngface.AbstractOption;

    let input: HTMLInputElement;
    let reported: (Ngface.AbstractOption | null)[];


    async function renderSingle(params: {
      value?: Ngface.AbstractOption, validators?: Ngface.Validator[], truncated?: boolean, options?: (Ngface.AbstractOption | null)[]
    } = {}): Promise<void>
    {
      const widget = NgfaceWidgetFactory.createRemoteGenericAutocomplete({
        id: 'widget',
        value: params.value,
        validators: params.validators ?? [],
        valueSet: {
          remote: false,
          truncated: params.truncated ?? false,
          values: (params.options ?? [first, second]).map(value => ({value: value as Ngface.AbstractOption, selected: true}))
        }
      });
      fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {widget}});
      fixture.componentRef.setInput('widgetid', 'widget');
      reported = [];
      fixture.componentInstance.onValueChange.subscribe(event => reported.push(event.value));
      document.body.appendChild(fixture.nativeElement);
      await stabilize();
      input = fixture.nativeElement.querySelector('input');
    }


    async function stabilize(): Promise<void>
    {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    }


    async function type(text: string): Promise<void>
    {
      input.focus();
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await stabilize();
    }


    async function clickOutside(): Promise<void>
    {
      input.blur();
      document.body.click();
      await stabilize();
    }


    function getOptions(): HTMLElement[]
    {
      return Array.from(document.querySelectorAll<HTMLElement>('mat-option'));
    }


    async function select(index: number): Promise<void>
    {
      getOptions()[index].click();
      await stabilize();
    }


    it('should report the selected option itself, also if its text is ambiguous', async () =>
    {
      await renderSingle();
      await type('comp');

      await select(1);

      expect(reported).toEqual([second]);
      expect(fixture.componentInstance.formControl.value).toEqual(second);
      expect(input.value).toBe('Company');
      expect(input.title).toBe('Company\nSzeged');
    });


    it('should drop the selection when the text is changed', async () =>
    {
      await renderSingle();
      await type('comp');
      await select(1);

      await type('Compan');
      fixture.componentInstance.onSearchTextChange('Compan');

      expect(fixture.componentInstance.getSelectedOption()).toBe(null);
      expect(reported).toEqual([second, null]);
    });


    it('should clear the typed text when leaving the field without selection', async () =>
    {
      await renderSingle({value: first});
      await type('comp');

      await clickOutside();

      expect(input.value).toBe('');
      expect(fixture.componentInstance.formControl.value).toBe(null);
      expect(reported).toEqual([null]);
    });


    it('should clear the typed text also if there are no matching options', async () =>
    {
      await renderSingle();
      await type('comp');
      fixture.componentInstance.onSearchTextChange('unknown');
      await type('unknown');
      expect(input.value).toBe('unknown');

      await clickOutside();

      expect(input.value).toBe('');
    });


    it('should keep the selected option when leaving the field', async () =>
    {
      await renderSingle({value: first});
      input.focus();

      await clickOutside();

      expect(input.value).toBe('Company');
      expect(reported).toEqual([]);
    });


    it('should be required until an option is selected, but without error while typing', async () =>
    {
      await renderSingle({validators: [{type: 'Required', message: 'Mandatory'} as Ngface.Validator]});

      await type('comp');
      expect(fixture.componentInstance.formControl.valid).toBe(false);
      expect(fixture.nativeElement.querySelector('mat-error')).toBe(null);

      await select(0);
      expect(fixture.componentInstance.formControl.valid).toBe(true);

      await type('comp');
      await clickOutside();
      expect(fixture.nativeElement.querySelector('mat-error').textContent.trim()).toBe('Mandatory');
    });


    it('should validate the text of the selected option', async () =>
    {
      await renderSingle({validators: [{type: 'Pattern', pattern: 'Comp.*', message: ''} as unknown as Ngface.Validator], value: first});
      expect(fixture.componentInstance.formControl.valid).toBe(true);

      fixture.componentInstance.formControl.setValue({id: '3', texts: ['Other']});
      expect(fixture.componentInstance.formControl.valid).toBe(false);
    });


    it('should display that the list is truncated', async () =>
    {
      await renderSingle({truncated: true});

      await type('comp');

      expect(getOptions().length).toBe(3);
      expect(getOptions()[2].textContent!.trim()).toBe('The list is truncated...');
      expect(getOptions()[2].getAttribute('aria-disabled')).toBe('true');
    });


    it('should tolerate the item without value sent for an empty list', async () =>
    {
      await renderSingle({options: [null]});

      await type('comp');

      expect(getOptions().length).toBe(0);
    });


    it('should be clearable', async () =>
    {
      fixture.componentRef.setInput('clearable', true);
      await renderSingle({value: first});

      fixture.nativeElement.querySelector('button').click();
      await stabilize();

      expect(input.value).toBe('');
      expect(reported).toEqual([null]);
      expect(fixture.nativeElement.querySelector('button')).toBe(null);
    });


    it('should not overwrite the loaded options when another input changes', async () =>
    {
      await renderSingle();
      const provider = (fixture.componentInstance as any).valueSetProvider;
      provider.valueSet = {remote: true, truncated: false, values: [{value: second, selected: true}]};

      fixture.componentRef.setInput('clearable', true);
      await stabilize();

      expect(provider.valueSet.values.length).toBe(1);
    });
  });


  it('should send the search text and the selection in multi-select mode', () =>
  {
    render(['one', 'two']);
    const events: GenericAutocompleteValueSetChangeEvent[] = [];
    fixture.componentInstance.onValueSetChange.subscribe(event => events.push(event));
    fixture.componentInstance.formControl.setValue('o');

    fixture.componentInstance.onItemSelected({
      masterSelect: false, id: 'one', value: {} as Ngface.AbstractOption, selected: true, selectable: true
    });

    expect(events.length).toBe(1);
    expect(events[0].searchText).toBe('o');
    expect(events[0].selectionChanged).toBe(true);
    expect(events[0].valueSet.values.map(item => item.selected)).toEqual([false, true]);
  });
});
