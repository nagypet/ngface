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
import {NgfaceWidgetFactory} from '../ngface-widget-factory';
import {NgfaceButtonComponent, OptionClickEvent} from './ngface-button.component';

describe('NgfaceButtonComponent', () =>
{
  let fixture: ComponentFixture<NgfaceButtonComponent>;

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(NgfaceButtonComponent);
  });


  function render(options: { [index: string]: string } | null, enabled = true): HTMLButtonElement
  {
    const widget = {...NgfaceWidgetFactory.createButton({id: 'button', enabled}), options};
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {button: widget}});
    fixture.componentRef.setInput('widgetid', 'button');
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('button');
  }


  function pressArrowDown(button: HTMLButtonElement): boolean
  {
    const event = new KeyboardEvent('keydown', {key: 'ArrowDown', cancelable: true});
    button.dispatchEvent(event);
    fixture.detectChanges();
    return event.defaultPrevented;
  }


  function getMenuItems(): HTMLElement[]
  {
    return Array.from(document.querySelectorAll<HTMLElement>('.mat-mdc-menu-item'));
  }


  it('should open the options with the keyboard', () =>
  {
    const button = render({a: 'Alpha', b: 'Beta'});
    let selected: OptionClickEvent | undefined;
    fixture.componentInstance.optionClick.subscribe(event => selected = event);

    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(pressArrowDown(button)).toBe(true);
    expect(getMenuItems().map(item => item.textContent?.trim())).toEqual(['Alpha', 'Beta']);

    getMenuItems()[1].click();
    expect(selected).toEqual({widgetId: 'button', optionId: 'b', optionValue: 'Beta'});
  });


  it('should not open the options of a disabled button', () =>
  {
    const button = render({a: 'Alpha'}, false);

    pressArrowDown(button);
    button.querySelector<HTMLElement>('.ngface-button-arrow')!.click();
    fixture.detectChanges();

    expect(getMenuItems()).toEqual([]);
  });


  it('should not handle the arrow key without options', () =>
  {
    const button = render(null);

    expect(button.hasAttribute('aria-haspopup')).toBe(false);
    expect(pressArrowDown(button)).toBe(false);
  });
});
