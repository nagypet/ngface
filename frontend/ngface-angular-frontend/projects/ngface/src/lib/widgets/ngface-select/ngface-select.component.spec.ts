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
import {NgfaceSelectComponent} from './ngface-select.component';

describe('NgfaceSelectComponent', () =>
{
  const WIDGET_ID = 'widget';
  let fixture: ComponentFixture<NgfaceSelectComponent>;

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(NgfaceSelectComponent);
  });


  function render(widget: Ngface.Select): void
  {
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {[WIDGET_ID]: widget}});
    fixture.componentRef.setInput('widgetid', WIDGET_ID);
    fixture.detectChanges();
  }


  it('should display the selected option', async () =>
  {
    render(NgfaceWidgetFactory.createSelect({id: WIDGET_ID, options: {a: 'Alpha', b: 'Beta'}, selected: 'b'}));
    // The mat-select initializes the selection asynchronously
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.formControl.value).toBe('b');
    expect(fixture.nativeElement.querySelector('.mat-mdc-select-value').textContent.trim()).toBe('Beta');
  });


  it('should be rendered without options', () =>
  {
    render(NgfaceWidgetFactory.createSelect({id: WIDGET_ID}));

    expect(fixture.componentInstance.getOptionIds()).toEqual([]);
    expect(fixture.componentInstance.getOptionValue('a')).toBeNull();
  });
});
