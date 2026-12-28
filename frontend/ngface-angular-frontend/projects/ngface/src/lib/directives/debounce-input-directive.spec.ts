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
import {DebounceInputDirective} from './debounce-input-directive';

@Component({
  template: '<input (debounceInput)="texts.push($event)" [debounceTime]="20">',
  imports: [DebounceInputDirective]
})
class HostComponent
{
  texts: string[] = [];
}

describe('DebounceInputDirective', () =>
{
  let fixture: ComponentFixture<HostComponent>;
  let input: HTMLInputElement;

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    input = fixture.nativeElement.querySelector('input');
  });


  function type(text: string): void
  {
    input.dispatchEvent(new Event('beforeinput'));
    input.value = text;
    input.dispatchEvent(new Event('input'));
  }


  function elapse(): Promise<void>
  {
    return new Promise(resolve => setTimeout(resolve, 60));
  }


  it('should emit only the last text', async () =>
  {
    type('a');
    type('ab');
    await elapse();

    expect(fixture.componentInstance.texts).toEqual(['ab']);
  });


  it('should not emit if the user restores the text', async () =>
  {
    type('ab');
    await elapse();
    type('abc');
    type('ab');
    await elapse();

    expect(fixture.componentInstance.texts).toEqual(['ab']);
  });


  it('should emit the same text again if it was changed programmatically in the meantime', async () =>
  {
    type('ab');
    await elapse();
    input.value = 'Selected option';
    type('ab');
    await elapse();

    expect(fixture.componentInstance.texts).toEqual(['ab', 'ab']);
  });
});
