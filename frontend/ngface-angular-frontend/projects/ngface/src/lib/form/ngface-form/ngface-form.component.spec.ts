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

import {Component} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {FormControl} from '@angular/forms';
import {provideNativeDateAdapter} from '@angular/material/core';
import {Ngface} from '../../ngface-models';
import {NgfaceGenericAutocompleteComponent} from '../../widgets/ngface-generic-autocomplete/ngface-generic-autocomplete.component';
import {NgfaceWidgetFactory} from '../../widgets/ngface-widget-factory';
import {NgfaceDateInputComponent} from '../../widgets/ngface-date-input/ngface-date-input.component';
import {FormBaseComponent} from '../form-base.component';
import {NgfaceFormComponent} from './ngface-form.component';

@Component({
  template: `
    <ngface-form [formdata]="formData">
      <ngface-date-input [formdata]="formData" widgetid="date"></ngface-date-input>
      <ngface-generic-autocomplete [formdata]="formData" widgetid="company"></ngface-generic-autocomplete>
    </ngface-form>`,
  imports: [NgfaceFormComponent, NgfaceDateInputComponent, NgfaceGenericAutocompleteComponent]
})
class HostComponent extends FormBaseComponent
{
  constructor()
  {
    super();
    const widget = {
      type: 'DateInput', id: 'date', label: '', hint: '', enabled: true, validators: [], data: {type: 'DateInput.Data', value: '2026-03-05'}
    } as unknown as Ngface.DateInput;
    this.formData = {id: 'form', title: '', widgets: {date: widget, company: NgfaceWidgetFactory.createRemoteGenericAutocomplete({id: 'company'})}};
  }
}

describe('NgfaceFormComponent', () =>
{
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(() =>
  {
    TestBed.configureTestingModule({providers: [provideNativeDateAdapter()]});
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });


  // Must pass in any time zone, also west of Greenwich
  [
    {name: 'the unchanged value', value: undefined, expected: '2026-03-05'},
    {name: 'a date at midnight', value: new Date(2026, 2, 9), expected: '2026-03-09'},
    {name: 'a date in the evening', value: new Date(2026, 2, 9, 23, 30), expected: '2026-03-09'},
    {name: 'a local date time as text', value: '2026-03-09T23:30:00', expected: '2026-03-09'},
    {name: 'an empty date', value: null, expected: null},
    {name: 'an invalid date', value: 'invalid', expected: null}
  ].forEach(({name, value, expected}) =>
    it(`should submit ${name} without time`, () =>
    {
      if (value !== undefined)
      {
        (fixture.componentInstance.formGroup.controls['date'] as FormControl).setValue(value, {emitModelToViewChange: false});
      }

      expect(fixture.componentInstance.getSubmitData()['date']).toEqual({type: 'DateInput.Data', value: expected} as unknown as Ngface.WidgetData);
    }));


  const option = {id: '24953050-2-12', type: 'hu.perit.ngface.core.widget.input.AutocompleteOption', texts: ['Company', 'Address']};
  [
    {name: 'the selected option', value: option, expected: option},
    {name: 'null while the user is typing', value: 'comp', expected: null},
    {name: 'null if nothing is selected', value: null, expected: null}
  ].forEach(({name, value, expected}) =>
    it(`should submit ${name} of a generic autocomplete`, () =>
    {
      (fixture.componentInstance.formGroup.controls['company'] as FormControl).setValue(value);

      expect(fixture.componentInstance.getSubmitData()['company'])
        .toEqual({type: 'GenericAutocomplete.Data', value: expected} as unknown as Ngface.WidgetData);
    }));
});
