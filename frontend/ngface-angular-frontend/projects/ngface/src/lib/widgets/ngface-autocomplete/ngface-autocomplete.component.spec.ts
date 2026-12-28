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
import {ValueSetItem} from '../types';
import {NgfaceWidgetFactory} from '../ngface-widget-factory';
import {NgfaceAutocompleteComponent} from './ngface-autocomplete.component';

describe('NgfaceAutocompleteComponent', () =>
{
  let fixture: ComponentFixture<NgfaceAutocompleteComponent>;

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(NgfaceAutocompleteComponent);
  });


  function render(texts: string[]): void
  {
    const widget = NgfaceWidgetFactory.createRemoteAutocomplete({
      id: 'widget',
      valueSet: {remote: true, truncated: false, values: texts.map(text => ({text, selected: true}))}
    });
    fixture.componentRef.setInput('multiselect', true);
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {widget}});
    fixture.componentRef.setInput('widgetid', 'widget');
    fixture.detectChanges();
  }


  function isMasterCheckBoxEnabled(): boolean
  {
    return fixture.componentInstance.isCheckBoxEnabled({masterSelect: true, text: '', selected: true, selectable: true});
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


  function getOptions(): ValueSetItem[]
  {
    return (fixture.componentInstance as any).valueSetProvider._filteredOptions$.value;
  }


  function renderLocal(texts: (string | null)[]): void
  {
    const values = texts.map(text => ({text, selected: true})) as Ngface.ValueSet.Item[];
    const widget = NgfaceWidgetFactory.createRemoteAutocomplete({id: 'widget', valueSet: {remote: false, truncated: false, values}});
    fixture.componentRef.setInput('multiselect', true);
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {widget}});
    fixture.componentRef.setInput('widgetid', 'widget');
    fixture.detectChanges();
  }


  it('should display the master checkbox already at the first time', () =>
  {
    render(['one']);

    expect(getOptions().map(option => option.masterSelect)).toEqual([true, false]);
  });


  it('should handle an empty text as blank', () =>
  {
    renderLocal([null, 'one']);
    expect(getOptions().slice(1).map(option => option.text)).toEqual(['(Blanks)', 'one']);

    fixture.componentInstance.onItemSelected(getOptions()[1], false);

    expect(getOptions().slice(1).map(option => option.selected)).toEqual([false, true]);
  });


  it('should not overwrite the loaded options when another input changes', () =>
  {
    const widget = NgfaceWidgetFactory.createRemoteAutocomplete({id: 'widget'});
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {widget}});
    fixture.componentRef.setInput('widgetid', 'widget');
    fixture.detectChanges();
    const provider = (fixture.componentInstance as any).valueSetProvider;
    provider.valueSet = {remote: true, truncated: false, values: [{text: 'loaded', selected: true}]};

    fixture.componentRef.setInput('clearable', true);
    fixture.detectChanges();

    expect(provider.valueSet.values.length).toBe(1);
  });
});
