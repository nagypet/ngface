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
import {FormGroup} from '@angular/forms';
import {provideNativeDateAdapter} from '@angular/material/core';
import {Ngface} from '../../ngface-models';
import {NgfaceDateTimeInputComponent} from './ngface-date-time-input.component';

describe('NgfaceDateTimeInputComponent', () =>
{
  const WIDGET_ID = 'widget';
  // Without an offset it is in the local time zone, so the test does not depend on that of the machine
  const VALUE = '2026-03-05T14:30:15';
  let fixture: ComponentFixture<NgfaceDateTimeInputComponent>;
  let component: NgfaceDateTimeInputComponent;
  let form: FormGroup;

  beforeEach(() =>
  {
    TestBed.configureTestingModule({providers: [provideNativeDateAdapter()]});
    fixture = TestBed.createComponent(NgfaceDateTimeInputComponent);
    component = fixture.componentInstance;
    form = new FormGroup({[WIDGET_ID]: component.formGroupItem});
  });


  function render(value: string | null, enabled = true, validators: Ngface.Validator[] = []): void
  {
    const widget = {
      type: 'DateTimeInput', id: WIDGET_ID, label: '', placeholder: '', hint: '', enabled, validators, data: {type: 'DateTimeInput.Data', value}
    } as unknown as Ngface.DateTimeInput;
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {[WIDGET_ID]: widget}});
    fixture.componentRef.setInput('widgetid', WIDGET_ID);
    fixture.detectChanges();
  }


  function getInput(field: 'date' | 'time'): HTMLInputElement
  {
    return fixture.nativeElement.querySelector(`.${field}-input input`);
  }


  function getError(field: 'date' | 'time'): string | undefined
  {
    return fixture.nativeElement.querySelector(`.${field}-input mat-error`)?.textContent.trim();
  }


  function enter(field: 'date' | 'time', text: string): void
  {
    const input = getInput(field);
    input.value = text;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  }


  it('should display the value without making the form dirty', () =>
  {
    render(VALUE);
    render('2026-03-06T08:00:00');

    expect(getInput('time').value).toBe('08:00:00');
    expect(component.formControl.value).toEqual(new Date(2026, 2, 6, 8, 0, 0));
    expect(form.dirty).toBe(false);
  });


  it('should update the value with the entered time', () =>
  {
    render(VALUE);

    enter('time', '16:45');

    expect(component.formControl.value).toEqual(new Date(2026, 2, 5, 16, 45, 0));
    expect(form.dirty).toBe(true);
    expect(form.valid).toBe(true);
  });


  it('should become dirty when the date is changed', () =>
  {
    render(VALUE);

    enter('date', '3/9/2026');

    expect(component.formControl.value.getDate()).toBe(9);
    expect(form.dirty).toBe(true);
  });


  it('should be invalid while the entered time is invalid', () =>
  {
    render(VALUE);

    enter('time', '99:99');
    expect(form.valid).toBe(false);
    expect(getError('time')).toBe('Invalid time format!');
    expect(getError('date')).toBeUndefined();

    enter('time', '10:00');
    expect(form.valid).toBe(true);
    expect(getError('time')).toBeUndefined();
  });


  it('should be valid again when the backend sends a new value', () =>
  {
    render(VALUE);
    enter('time', '99:99');

    render(VALUE);

    expect(form.valid).toBe(true);
    expect(getInput('time').value).toBe('14:30:15');
  });


  it('should display the error of the missing date', () =>
  {
    render(null, true, [{type: 'Required', message: 'Required!'} as Ngface.Required]);
    enter('date', '');

    expect(form.valid).toBe(false);
    expect(getError('date')).toBe('Required!');
  });


  it('should follow the enabled state of the widget in both fields', () =>
  {
    render(VALUE, false);
    expect([getInput('date').disabled, getInput('time').disabled]).toEqual([true, true]);

    render(VALUE, true);
    expect([getInput('date').disabled, getInput('time').disabled]).toEqual([false, false]);
  });
});
