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
import {NgfaceDataTableComponent, TableReloadEvent, TableViewParamsChangeEvent} from './ngface-data-table.component';

describe('NgfaceDataTableComponent with a table created on the client', () =>
{
  const TABLE_ID = 'table';
  let fixture: ComponentFixture<NgfaceDataTableComponent>;

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(NgfaceDataTableComponent);
  });


  function render(table: Ngface.Table<number>): HTMLElement
  {
    fixture.componentRef.setInput('formdata', {id: 'form', title: '', widgets: {[TABLE_ID]: table}});
    fixture.componentRef.setInput('widgetid', TABLE_ID);
    fixture.detectChanges();
    return fixture.nativeElement;
  }


  function createTable(text: string | null, total?: string): Ngface.Table<number>
  {
    return NgfaceWidgetFactory.createTable({
      id: TABLE_ID,
      columns: [{id: 'no', text: 'No', size: 'XS'}, {id: 'text', text: 'Text', wrap: true}],
      rows: [{id: 1, cells: {no: '1', text}}],
      total: total ? {no: '', text: total} : undefined
    });
  }


  function getTexts(element: HTMLElement, selector: string): (string | undefined)[]
  {
    return Array.from(element.querySelectorAll(selector)).map(cell => cell.textContent?.trim());
  }


  it('should render the columns and rows without a paginator', () =>
  {
    const element = render(createTable('OK'));

    expect(getTexts(element, 'th')).toEqual(['No', 'Text']);
    expect(getTexts(element, 'tbody td')).toEqual(['1', 'OK']);
    expect(element.querySelector('mat-paginator')).toBeNull();
    expect(element.querySelectorAll('.cell-wrap').length).toBe(1);
  });


  it('should follow the changes of the height', () =>
  {
    const element = render(createTable('OK'));
    const scrollableArea = element.querySelector<HTMLElement>('.ngface-data-table-scrollable-area')!;
    expect(scrollableArea.style.height).toBe('300px');

    fixture.componentRef.setInput('heightpx', 450);
    fixture.detectChanges();

    expect(scrollableArea.style.height).toBe('450px');
  });


  it('should display HTML as plain text', () =>
  {
    const text = '<img src="x" onerror="alert(1)"> & \'<b>550</b>\'';
    const element = render(createTable(text, text));

    expect(getTexts(element, 'tbody td')[1]).toBe(text);
    expect(getTexts(element, 'tfoot td')[1]).toBe(text);
    expect(element.querySelector('img, b')).toBeNull();
  });


  it('should display a missing text as an empty cell', () =>
  {
    expect(getTexts(render(createTable(null)), 'tbody td')).toEqual(['1', '']);
  });


  it('should reload without a paginator', async () =>
  {
    render(createTable('OK'));
    let viewParams: TableViewParamsChangeEvent | undefined;
    fixture.componentInstance.tableViewParamsChangeEvent.subscribe(event => viewParams = event);
    const reloaded = new Promise<TableReloadEvent>(resolve => fixture.componentInstance.tableReloadEvent.subscribe(resolve));

    fixture.componentInstance.reloadTable();

    expect(viewParams?.paginator).toBeNull();
    expect((await reloaded).page).toEqual({index: 0, size: 1});
  });


  it('should reload when the page is changed', () =>
  {
    const table = createTable('OK');
    table.data.paginator = {pageIndex: 0, pageSize: 5, length: 20, pageSizeOptions: [5]};
    const element = render(table);
    let viewParams: TableViewParamsChangeEvent | undefined;
    fixture.componentInstance.tableViewParamsChangeEvent.subscribe(event => viewParams = event);

    element.querySelector<HTMLButtonElement>('.mat-mdc-paginator-navigation-next')!.click();

    expect(viewParams?.paginator?.pageIndex).toBe(1);
  });


  [
    {prefix: null, suffix: null, expected: '12'},
    {prefix: '', suffix: null, expected: '12'},
    {prefix: '€', suffix: null, expected: '€12'},
    {prefix: '€', suffix: 'net', expected: '€12 net'}
  ].forEach(({prefix, suffix, expected}) =>
    it(`should display a number with prefix '${prefix}' and suffix '${suffix}' as '${expected}'`, () =>
    {
      const table = createTable('OK');
      table.rows[0].cells['text'] = {
        type: 'NumericCell', value: 12, label: '', style: '', format: {prefix, suffix, precision: 0, digitGrouping: true}
      } as unknown as Ngface.NumericCell;

      expect(getTexts(render(table), 'tbody td')[1]).toBe(expected);
    }));


  it('should be rendered with an initial sorter', () =>
  {
    const table = createTable('OK');
    table.columns['no'].sortable = true;
    table.data.sorter = {column: 'no', direction: 'DESC'};

    const element = render(table);

    expect(fixture.componentInstance.matSort.active).toBe('no');
    expect(fixture.componentInstance.matSort.direction).toBe('desc');
    expect(getTexts(element, 'tbody td')).toEqual(['1', 'OK']);
  });


  it('should reload when a sort header is clicked', () =>
  {
    const table = createTable('OK');
    table.columns['no'].sortable = true;
    const element = render(table);
    let viewParams: TableViewParamsChangeEvent | undefined;
    fixture.componentInstance.tableViewParamsChangeEvent.subscribe(event => viewParams = event);

    element.querySelector<HTMLElement>('.ngface-sort-header')!.click();

    expect(viewParams?.sorter).toEqual({column: 'no', direction: 'ASC'});
  });


  it('should be rendered when a cell is missing', () =>
  {
    const table = createTable('OK');
    delete table.rows[0].cells['text'];

    expect(getTexts(render(table), 'tbody td')).toEqual(['1', 'NULL']);
  });


  it('should jump to the first page in both events when a filter is applied', async () =>
  {
    const table = createTable('OK');
    table.data.paginator = {pageIndex: 3, pageSize: 5, length: 20, pageSizeOptions: [5]};
    render(table);
    let viewParams: TableViewParamsChangeEvent | undefined;
    fixture.componentInstance.tableViewParamsChangeEvent.subscribe(event => viewParams = event);
    const reloaded = new Promise<TableReloadEvent>(resolve => fixture.componentInstance.tableReloadEvent.subscribe(resolve));

    fixture.componentInstance.onFiltererChange({column: 'no', operator: 'IN', valueSet: {values: []}} as unknown as Ngface.Filterer);

    expect(viewParams?.paginator?.pageIndex).toBe(0);
    expect((await reloaded).page.index).toBe(0);
  });


  [
    {enabled: true, forceEnabled: false, disabledRow: false, expected: true},
    {enabled: true, forceEnabled: false, disabledRow: true, expected: false},
    {enabled: false, forceEnabled: false, disabledRow: false, expected: false},
    {enabled: false, forceEnabled: true, disabledRow: true, expected: true}
  ].forEach(({enabled, forceEnabled, disabledRow, expected}) =>
    it(`should display the action as ${expected ? 'enabled' : 'disabled'} (enabled: ${enabled}, forced: ${forceEnabled}, disabled row: ${disabledRow})`, () =>
    {
      const table = createTable('OK');
      const action = NgfaceWidgetFactory.createAction({id: 'action', label: 'Action', icon: 'edit', style: 'ICON', enabled, forceEnabled});
      table.rows[0].disabled = disabledRow;
      table.rows[0].cells['text'] = {type: 'ActionCell', value: [action], label: '', style: ''} as unknown as Ngface.ActionCell;

      const button = render(table).querySelector<HTMLButtonElement>('.action-button')!;

      expect(button.disabled).toBe(!expected);
      expect(button.querySelector('mat-icon')!.classList.contains('ngface-mat-icon-enabled')).toBe(expected);
    }));
});
