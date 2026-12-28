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

import {registerLocaleData} from '@angular/common';
import localeHu from '@angular/common/locales/hu';
import {LOCALE_ID} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Ngface} from '../../ngface-models';
import {NgfaceNumericInputComponent} from './ngface-numeric-input.component';

describe('NgfaceNumericInputComponent', () =>
{
  const WIDGET_ID = 'widget';
  const NBSP = '\u00a0';
  const NARROW_NBSP = '\u202f';
  let fixture: ComponentFixture<NgfaceNumericInputComponent>;

  function createComponent(locale: string): void
  {
    registerLocaleData(localeHu);
    TestBed.configureTestingModule({providers: [{provide: LOCALE_ID, useValue: locale}]});
    fixture = TestBed.createComponent(NgfaceNumericInputComponent);
  }


  async function render(value: number | null, enabled = true, precision: number | null = null, validators: Ngface.Validator[] = []): Promise<HTMLInputElement>
  {
    const widget = {
      type: 'NumericInput',
      id: WIDGET_ID,
      label: '',
      placeholder: '',
      hint: '',
      enabled,
      validators,
      data: {type: 'NumericInput.Data', value},
      format: {precision, prefix: null, suffix: null, digitGrouping: true, validators: []}
    } as unknown as Ngface.NumericInput;
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {[WIDGET_ID]: widget}});
    fixture.componentRef.setInput('widgetid', WIDGET_ID);
    await update();
    return fixture.nativeElement.querySelector('input');
  }


  // The ngModel updates the input asynchronously
  async function update(): Promise<void>
  {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }


  async function enterText(input: HTMLInputElement, text: string): Promise<void>
  {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await update();
  }


  describe('with Hungarian locale', () =>
  {
    beforeEach(() => createComponent('hu'));

    [
      {value: 0, expected: '0'},
      {value: 1234.5, expected: `1${NBSP}234,5`},
      {value: -1, expected: '-1'},
      {value: null, expected: ''}
    ].forEach(({value, expected}) =>
      it(`should display ${value} as '${expected}'`, async () => expect((await render(value)).value).toBe(expected)));


    it('should keep the entered zero', async () =>
    {
      const input = await render(5);

      await enterText(input, '0');

      expect(fixture.componentInstance.formControl.value).toBe(0);
      expect(input.value).toBe('0');
    });


    it('should clear the text when the value is cleared', async () =>
    {
      const input = await render(5);

      for (const emptyValue of [null, undefined, ''])
      {
        fixture.componentInstance.formControl.setValue(5);
        fixture.componentInstance.formControl.setValue(emptyValue);
        await update();
        expect(input.value).toBe('');
      }
    });


    [
      {name: 'space', text: '1 234 567,5'},
      {name: 'non-breaking space', text: `1${NBSP}234${NBSP}567,5`},
      {name: 'narrow non-breaking space', text: `1${NARROW_NBSP}234${NARROW_NBSP}567,5`},
      {name: 'nothing', text: ' 1234567,5 '}
    ].forEach(({name, text}) =>
      it(`should accept a number grouped by ${name}`, async () =>
      {
        const input = await render(null);

        await enterText(input, text);

        expect(fixture.componentInstance.formControl.value).toBe(1234567.5);
        expect(input.value).toBe(`1${NBSP}234${NBSP}567,5`);
      }));


    it('should follow the enabled state of the widget', async () =>
    {
      expect((await render(5, false)).disabled).toBe(true);
      expect((await render(5, true)).disabled).toBe(false);
    });
  });


  describe('with a required value', () =>
  {
    const REQUIRED = {type: 'Required', message: 'Required!'} as Ngface.Required;

    beforeEach(() => createComponent('hu'));


    function getError(): string | undefined
    {
      return fixture.nativeElement.querySelector('mat-error')?.textContent.trim();
    }


    it('should not display the error before the user touches the field', async () =>
    {
      await render(null, true, null, [REQUIRED]);

      expect(fixture.componentInstance.formControl.valid).toBe(false);
      expect(getError()).toBeUndefined();
    });


    it('should display the error after leaving the empty field', async () =>
    {
      const input = await render(null, true, null, [REQUIRED]);

      input.dispatchEvent(new Event('blur'));
      await update();

      expect(getError()).toBe('Required!');
    });


    it('should display the error when the form is marked as touched by the application', async () =>
    {
      await render(null, true, null, [REQUIRED]);

      fixture.componentInstance.formControl.markAllAsTouched();
      await update();

      expect(getError()).toBe('Required!');
    });
  });


  describe('with a precision', () =>
  {
    beforeEach(() => createComponent('hu'));


    it('should keep the entered value by default', async () =>
    {
      const input = await render(null, true, 2);

      await enterText(input, '1,239');

      expect(input.value).toBe('1,24');
      expect(fixture.componentInstance.formControl.value).toBe(1.239);
    });


    [
      {text: '1,239', precision: 2, display: '1,24', value: 1.24},
      {text: '1,005', precision: 2, display: '1,01', value: 1.01},
      {text: '-1234,5', precision: 0, display: `-1${NBSP}235`, value: -1235},
      {text: '1,239', precision: null, display: '1,239', value: 1.239}
    ].forEach(({text, precision, display, value}) =>
      it(`should round ${text} to precision ${precision} if roundToPrecision is set`, async () =>
      {
        fixture.componentRef.setInput('roundToPrecision', true);
        const input = await render(null, true, precision);

        await enterText(input, text);

        expect(input.value).toBe(display);
        expect(fixture.componentInstance.formControl.value).toBe(value);
      }));
  });


  describe('with English locale', () =>
  {
    beforeEach(() => createComponent('en-US'));

    it('should accept a number grouped by comma', async () =>
    {
      const input = await render(null);

      await enterText(input, '1,234.5');

      expect(fixture.componentInstance.formControl.value).toBe(1234.5);
      expect(input.value).toBe('1,234.5');
    });
  });
});
