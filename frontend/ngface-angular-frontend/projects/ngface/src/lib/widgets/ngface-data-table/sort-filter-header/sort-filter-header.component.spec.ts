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
import {Ngface} from '../../../ngface-models';
import {SortFilterHeaderComponent} from './sort-filter-header.component';

describe('SortFilterHeaderComponent', () =>
{
  let fixture: ComponentFixture<SortFilterHeaderComponent>;

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(SortFilterHeaderComponent);
    fixture.componentRef.setInput('filterable', true);
    fixture.componentRef.setInput('filterer', {
      column: 'column', active: false, searchText: '', valueSet: {remote: false, truncated: false, values: [{text: 'apple', selected: true}]}
    } as unknown as Ngface.Filterer);
    fixture.detectChanges();
    openFilter();
  });


  function openFilter(): void
  {
    fixture.nativeElement.querySelector('.ngface-filter-header').click();
    fixture.detectChanges();
  }


  function countElements(): number[]
  {
    return ['.cdk-overlay-backdrop', '.cdk-overlay-pane', 'ngface-excel-filter'].map(selector => document.querySelectorAll(selector).length);
  }


  it('should open the filter', () =>
  {
    expect(countElements()).toEqual([1, 1, 1]);
  });


  it('should remove the overlay when the header is destroyed', () =>
  {
    fixture.destroy();

    expect(countElements()).toEqual([0, 0, 0]);
  });


  it('should remove the overlay when the filter is closed and open it again', () =>
  {
    fixture.componentInstance.onExcelFilterClosed(undefined);
    expect(countElements()[2]).toBe(0);

    openFilter();
    expect(countElements()[2]).toBe(1);
  });


  it('should open the filter as wide as the column within reasonable limits', () =>
  {
    fixture.componentInstance.onExcelFilterClosed(undefined);
    fixture.nativeElement.getBoundingClientRect = () => new DOMRect(0, 0, 350, 36);

    openFilter();

    const style = document.querySelector<HTMLElement>('.cdk-overlay-pane')!.style;
    expect([style.width, style.minWidth, style.maxWidth]).toEqual(['350px', '220px', '600px']);
  });


  it('should close the filter with Escape from any element of the panel', () =>
  {
    document.querySelector('.clear-filter')!.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));

    expect(countElements()).toEqual([0, 0, 0]);
  });
});
