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
import {TestBed} from '@angular/core/testing';
import {NumericInputFilterDirective} from './numeric-input-filter-directive';

@Component({
  template: '<input numericInputFilter>',
  imports: [NumericInputFilterDirective]
})
class HostComponent
{
}

describe('NumericInputFilterDirective', () =>
{
  function isBlocked(init: KeyboardEventInit): boolean
  {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const event = new KeyboardEvent('keydown', {...init, cancelable: true});
    fixture.nativeElement.querySelector('input').dispatchEvent(event);
    return event.defaultPrevented;
  }


  ['0', '9', '.', ',', '-'].forEach(key =>
    it(`should allow the character '${key}'`, () => expect(isBlocked({key})).toBe(false)));

  // On a French keyboard the digits are typed with shift
  it('should allow a digit typed with shift', () => expect(isBlocked({key: '1', shiftKey: true})).toBe(false));

  ['Backspace', 'Delete', 'Tab', 'Enter', 'Escape', 'Home', 'End', 'ArrowLeft', 'ArrowDown', 'F5', 'F12'].forEach(key =>
    it(`should allow the key ${key}`, () => expect(isBlocked({key})).toBe(false)));

  ['a', 'c', 'v', 'x', 'z', 'r'].forEach(key =>
    it(`should allow the shortcuts Ctrl+${key} and Cmd+${key}`, () =>
    {
      expect(isBlocked({key, ctrlKey: true})).toBe(false);
      expect(isBlocked({key, metaKey: true})).toBe(false);
    }));

  ['a', 'e', 'Z', ' ', '+', '/', ':', 'á', 'Dead'].forEach(key =>
    it(`should block '${key}'`, () => expect(isBlocked({key})).toBe(true)));

  it('should block a character typed with AltGr', () => expect(isBlocked({key: '@', ctrlKey: true, altKey: true})).toBe(true));
});
