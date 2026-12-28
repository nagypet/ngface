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

import {Directive, ElementRef, HostListener, inject, Input, Output} from "@angular/core";
import {Subject, timer} from "rxjs";
import {debounce, filter} from "rxjs/operators";

@Directive({
    selector: '[debounceInput]',
    standalone: true
})
export class DebounceInputDirective
{
  @Input()
  debounceTime: number = 0;

  private readonly input: HTMLInputElement = inject(ElementRef).nativeElement;

  /** The text before the user started typing. The text may have been changed programmatically since the last emission. */
  private originalText?: string;
  private typing = false;


  @HostListener('beforeinput')
  onBeforeInput(): void
  {
    if (!this.typing)
    {
      this.originalText = this.input.value;
    }
  }


  @HostListener('input', ['$event'])
  onInput(event: Event): void
  {
    this.typing = true;
    this.value$.next((event.target as HTMLInputElement).value);
  }

  private value$ = new Subject<string>();

  @Output()
  readonly debounceInput = this.value$.pipe(
    debounce(() => timer(this.debounceTime || 0)),
    filter(text => this.isTextChanged(text))
  );


  private isTextChanged(text: string): boolean
  {
    const isChanged = text !== this.originalText;
    this.typing = false;
    this.originalText = undefined;
    return isChanged;
  }
}
