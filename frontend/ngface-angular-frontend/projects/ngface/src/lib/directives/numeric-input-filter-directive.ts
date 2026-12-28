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

import {Directive, ElementRef, HostListener} from '@angular/core';

@Directive({
    selector: '[numericInputFilter]',
    standalone: true
})
export class NumericInputFilterDirective
{

  constructor(private el: ElementRef)
  {
  }

  @HostListener('keydown', ['$event']) onKeyDown(event: any)
  {
    const e = <KeyboardEvent> event;

    if (!this.isShortcut(e) && !this.isControlKey(e) && !this.isNumericCharacter(e))
    {
      e.preventDefault();
    }
  }


  /** E.g. Ctrl+C or Cmd+C. On Windows AltGr is reported as Ctrl+Alt, but that types a character. */
  private isShortcut(e: KeyboardEvent): boolean
  {
    return (e.ctrlKey || e.metaKey) && !e.altKey;
  }


  /** The keys not typing a character have a name, e.g. Tab, ArrowLeft or F5. A dead key types an accent. */
  private isControlKey(e: KeyboardEvent): boolean
  {
    return e.key.length > 1 && e.key !== 'Dead';
  }


  private isNumericCharacter(e: KeyboardEvent): boolean
  {
    return /^[0-9.,-]$/.test(e.key);
  }
}
