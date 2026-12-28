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
import {NgfaceTextInputComponent} from './ngface-text-input.component';

describe('NgfaceTextInputComponent', () =>
{
  const WIDGET_ID = 'widget';
  const LETTERS = {type: 'Pattern', pattern: '[a-z]*[0-9]*', message: 'Letters first!'} as Ngface.Pattern;
  const DIGIT = {type: 'Pattern', pattern: '.*[0-9].*', message: 'Digit!'} as Ngface.Pattern;
  let fixture: ComponentFixture<NgfaceTextInputComponent>;

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(NgfaceTextInputComponent);
  });


  function render(value: string, validators: Ngface.Validator[] = []): void
  {
    const widget = NgfaceWidgetFactory.createTextInput({id: WIDGET_ID, value, validators});
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {[WIDGET_ID]: widget}});
    fixture.componentRef.setInput('widgetid', WIDGET_ID);
    fixture.detectChanges();
  }


  it('should keep the entered value when another input is changed', () =>
  {
    render('old');
    fixture.componentInstance.formControl.setValue('entered');

    fixture.componentRef.setInput('focused', true);
    fixture.detectChanges();

    expect(fixture.componentInstance.formControl.value).toBe('entered');
  });


  it('should take over the new value from the backend', () =>
  {
    render('old');
    fixture.componentInstance.formControl.setValue('entered');

    render('new');

    expect(fixture.componentInstance.formControl.value).toBe('new');
  });


  [
    {value: 'abc', error: 'Digit!'},
    {value: '1a', error: 'Letters first!'},
    {value: 'a1', error: null}
  ].forEach(({value, error}) =>
    it(`should display the message of the failed pattern for '${value}'`, () =>
    {
      render(value, [LETTERS, DIGIT]);

      expect(fixture.componentInstance.getValidationErrors()).toBe(error);
    }));


  it('should display the message of the size validator', () =>
  {
    render('abc', [{type: 'Size', min: 1, max: 2, message: 'Size!'} as Ngface.Size]);

    expect(fixture.componentInstance.getValidationErrors()).toBe('Size!');
  });
});
