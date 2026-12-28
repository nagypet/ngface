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

import {TestBed} from '@angular/core/testing';
import {provideNativeDateAdapter} from '@angular/material/core';
import {Ngface} from '../../ngface-models';
import {NgfaceDateInputComponent} from './ngface-date-input.component';

describe('NgfaceDateInputComponent', () =>
{
  function enter(text: string): string
  {
    TestBed.configureTestingModule({providers: [provideNativeDateAdapter()]});
    const fixture = TestBed.createComponent(NgfaceDateInputComponent);
    const widget = {
      type: 'DateInput', id: 'date', label: '', hint: '', enabled: true,
      validators: [{type: 'Required', message: 'Mandatory'}], data: {type: 'DateInput.Data', value: '2026-03-05'}
    } as unknown as Ngface.DateInput;
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {date: widget}});
    fixture.componentRef.setInput('widgetid', 'date');
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = text;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('mat-error')?.textContent.trim() ?? '';
  }


  it('should display that the text is not a date', () =>
  {
    expect(enter('not a date')).toBe('Invalid date format!');
  });


  it('should display the message of the backend if the date is missing', () =>
  {
    expect(enter('')).toBe('Mandatory');
  });


  it('should accept a valid date', () =>
  {
    expect(enter('3/9/2026')).toBe('');
  });
});
