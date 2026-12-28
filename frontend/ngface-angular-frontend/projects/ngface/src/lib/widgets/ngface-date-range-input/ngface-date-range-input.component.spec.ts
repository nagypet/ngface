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
import {provideNativeDateAdapter} from '@angular/material/core';
import {Ngface} from '../../ngface-models';
import {NgfaceDateRangeInputComponent} from './ngface-date-range-input.component';

describe('NgfaceDateRangeInputComponent', () =>
{
  const WIDGET_ID = 'widget';
  const DATE = '2026-01-01';
  const START_REQUIRED = {type: 'Required', message: 'Start!'} as Ngface.Required;
  const END_REQUIRED = {type: 'Required', message: 'End!'} as Ngface.Required;
  let fixture: ComponentFixture<NgfaceDateRangeInputComponent>;

  beforeEach(() =>
  {
    TestBed.configureTestingModule({providers: [provideNativeDateAdapter()]});
    fixture = TestBed.createComponent(NgfaceDateRangeInputComponent);
  });


  function render(startDate: string | null, endDate: string | null, validators: Ngface.Validator[], validators2: Ngface.Validator[]): void
  {
    const widget = {
      type: 'DateRangeInput', id: WIDGET_ID, label: '', placeholder: '', placeholder2: '', hint: '', enabled: true, validators, validators2,
      data: {type: 'DateRangeInput.Data', startDate, endDate}
    } as unknown as Ngface.DateRangeInput;
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {[WIDGET_ID]: widget}});
    fixture.componentRef.setInput('widgetid', WIDGET_ID);
    fixture.detectChanges();
  }


  [
    {name: 'no validators', start: null, end: null, validators: [], validators2: [], errors: ''},
    {name: 'a required end, both missing', start: null, end: null, validators: [], validators2: [END_REQUIRED], errors: 'End!'},
    {name: 'a required end, both set', start: DATE, end: DATE, validators: [], validators2: [END_REQUIRED], errors: ''},
    {name: 'a required range, end missing', start: DATE, end: null, validators: [START_REQUIRED], validators2: [], errors: 'Start!'},
    {name: 'a required range, both missing', start: null, end: null, validators: [START_REQUIRED], validators2: [], errors: 'Start!'},
    {name: 'own messages, both missing', start: null, end: null, validators: [START_REQUIRED], validators2: [END_REQUIRED], errors: 'Start! End!'},
    {name: 'own messages, end missing', start: DATE, end: null, validators: [START_REQUIRED], validators2: [END_REQUIRED], errors: 'End!'}
  ].forEach(({name, start, end, validators, validators2, errors}) =>
    it(`should validate with ${name}`, () =>
    {
      render(start, end, validators, validators2);

      expect(fixture.componentInstance.getValidationErrors()).toBe(errors);
      expect(fixture.componentInstance.range.valid).toBe(errors === '');
    }));


  it('should mark only the end date as required', () =>
  {
    render(null, null, [], [END_REQUIRED]);

    const inputs = Array.from<HTMLInputElement>(fixture.nativeElement.querySelectorAll('input'));
    expect(inputs.map(input => input.required)).toEqual([false, true]);
  });
});
