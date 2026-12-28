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
import {Ngface} from '../../../ngface-models';
import {ExcelFilterComponent, FilterChangeEvent, ValueSetSearchEvent} from './excel-filter.component';

describe('ExcelFilterComponent', () =>
{
  let fixture: ComponentFixture<ExcelFilterComponent>;
  let changes: FilterChangeEvent[];
  let searches: ValueSetSearchEvent[];

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(ExcelFilterComponent);
    changes = [];
    searches = [];
    fixture.componentInstance.filtererChangeEvent.subscribe(event => changes.push(event));
    fixture.componentInstance.valueSetSearchEvent.subscribe(event => searches.push(event));
  });


  function render(remote: boolean, truncated = false): void
  {
    const values = ['apple', 'pear'].map(text => ({text, selected: true}));
    fixture.componentRef.setInput('filterer', {
      column: 'column', type: 'TEXT', operator: 'IN', active: false, searchText: '', valueSet: {remote, truncated, values}
    } as unknown as Ngface.Filterer);
    fixture.detectChanges();
  }


  function typeAndPressEnter(text: string): void
  {
    const input = fixture.nativeElement.querySelector('input[type=text]');
    input.value = text;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter'}));
    fixture.detectChanges();
  }


  function getSelectedTexts(event: FilterChangeEvent): string[]
  {
    return event.filterer!.valueSet.values.filter(item => item.selected).map(item => item.text);
  }


  it('should create', () =>
  {
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });


  it('should apply the text entered right before pressing enter', () =>
  {
    render(false);

    typeAndPressEnter('app');

    expect(changes.length).toBe(1);
    expect(changes[0].changed).toBe(true);
    expect(getSelectedTexts(changes[0])).toEqual(['apple']);
  });


  it('should load the matching remote values before applying the entered text', () =>
  {
    render(true);

    typeAndPressEnter('ban');
    expect(changes).toEqual([]);
    expect(searches[searches.length - 1].searchText).toBe('ban');

    fixture.componentInstance.valueSetProvider.setValueSet({remote: true, truncated: false, values: [{text: 'banana', selected: true}]});
    typeAndPressEnter('ban');
    expect(changes.length).toBe(1);
    expect(getSelectedTexts(changes[0])).toEqual(['banana']);
  });


  it('should clear the filter', () =>
  {
    render(false);
    typeAndPressEnter('app');

    fixture.componentInstance.onClearFilter();

    expect(changes[1].changed).toBe(false);
  });


  it('should display that the list is truncated, also while searching', () =>
  {
    render(false, true);
    expect(fixture.nativeElement.textContent).toContain('The list is truncated...');

    fixture.componentInstance.formControlSearch.setValue('app');
    fixture.componentInstance.onSearchTextChange('app');
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('The list is truncated...');

    fixture.nativeElement.querySelector('.list-info').click();
    fixture.componentInstance.onOk();
    expect(getSelectedTexts(changes[0])).toEqual(['apple']);
  });


  it('should apply or close the filter with the buttons', () =>
  {
    render(false);
    let countClosed = 0;
    fixture.componentInstance.onCloseEvent.subscribe(() => countClosed++);
    const [ok, cancel]: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('ngface-button button'));
    expect([ok, cancel].map(button => button.textContent!.trim())).toEqual(['OK', 'Cancel']);

    cancel.click();
    expect([countClosed, changes.length]).toEqual([1, 0]);

    ok.click();
    expect([countClosed, changes.length]).toEqual([1, 1]);
  });


  [true, false].forEach(remote =>
    it(`should ${remote ? '' : 'not '}reserve the place of the values if they are ${remote ? '' : 'not '}loaded from the server`, () =>
    {
      render(remote);

      expect(fixture.nativeElement.querySelector('.listbox').classList.contains('remote')).toBe(remote);
    }));
});
