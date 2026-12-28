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
import {Ngface} from './ngface-models';
import {DEFAULT_NGFACE_TEXTS, NGFACE_TEXTS, provideNgfaceTexts} from './ngface-texts';
import {ExcelFilterComponent} from './widgets/ngface-data-table/excel-filter/excel-filter.component';
import {NgfaceDataTableComponent} from './widgets/ngface-data-table/ngface-data-table.component';

describe('NgfaceTexts', () =>
{
  const filterer = {
    column: 'name', active: false, searchText: '', valueSet: {remote: false, truncated: true, values: [{text: null, selected: true}]}
  } as unknown as Ngface.Filterer;


  function renderExcelFilter(): string
  {
    const fixture = TestBed.createComponent(ExcelFilterComponent);
    fixture.componentRef.setInput('filterer', filterer);
    fixture.detectChanges();
    return fixture.nativeElement.textContent;
  }


  it('should be English by default', () =>
  {
    expect(TestBed.inject(NGFACE_TEXTS)).toEqual(DEFAULT_NGFACE_TEXTS);

    const text = renderExcelFilter();
    ['Clear filter', '(Select All)', '(Blanks)', 'The list is truncated...', 'OK', 'Cancel'].forEach(expected => expect(text).toContain(expected));
  });


  it('should override only the given texts', () =>
  {
    TestBed.configureTestingModule({providers: [provideNgfaceTexts({clearFilter: 'Szűrő törlése', blanks: '(Üres)'})]});

    const text = renderExcelFilter();
    ['Szűrő törlése', '(Üres)', '(Select All)'].forEach(expected => expect(text).toContain(expected));
    expect(text).not.toContain('(Blanks)');
  });


  it('should send the translated blank item as null to the backend', () =>
  {
    TestBed.configureTestingModule({providers: [provideNgfaceTexts({blanks: '(Üres)'})]});
    const table = TestBed.createComponent(NgfaceDataTableComponent).componentInstance;

    expect(table.getText({text: '(Üres)', selected: true})).toEqual({text: null} as unknown as Ngface.DataRetrievalParams.Filter.Item);
    expect(table.getText({text: 'Alma', selected: true})).toEqual({text: 'Alma'});
  });
});
