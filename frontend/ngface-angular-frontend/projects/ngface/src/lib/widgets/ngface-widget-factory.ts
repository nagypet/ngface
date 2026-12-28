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

import {Ngface} from '../ngface-models';
import TextPlacement = Ngface.TextPlacement;
import Action = Ngface.Action;

export interface TableColumnInput
{
  id: string;
  text: string;
  size?: Ngface.Column.Size;
  /** Breaks the long texts into more lines instead of widening the column */
  wrap?: boolean;
}

/** The plain texts of the cells by the id of the column. A missing text is displayed as an empty cell. */
export type TableCellTexts = { [column: string]: string | null };

export interface TableRowInput<T>
{
  id: T;
  cells: TableCellTexts;
}

export class NgfaceWidgetFactory
{

  public static createTextInput(input: Partial<{
    id: string;
    label: string;
    value: string;
    validators: Ngface.Validator[];
    password: boolean
  }> = {}): Ngface.TextInput
  {
    const defaults = {
      id: '',
      label: 'undefined label',
      value: '',
      validators: [],
      password: false
    };

    const params = {...defaults, ...input};

    return {
      id: params.id,
      type: 'TextInput',
      password: params.password,
      label: params.label,
      placeholder: params.label,
      hint: '',
      data: {type: 'TextInput.Data', value: params.value},
      enabled: true,
      validators: params.validators
    } as Ngface.TextInput;
  }


  public static createRemoteAutocomplete(input: Partial<{
    id: string;
    label: string;
    placeholder: string;
    value: string;
    validators: Ngface.Validator[];
    valueSet: Ngface.ValueSet;
  }> = {}): Ngface.Autocomplete
  {
    const defaults = {
      id: '',
      label: 'undefined label',
      placeholder: '',
      value: '',
      validators: [],
      valueSet: {remote: true, truncated: false, values: []}
    };

    const params = {...defaults, ...input};

    return {
      id: params.id,
      type: 'Autocomplete',
      label: params.label,
      placeholder: params.placeholder,
      hint: '',
      data: {type: 'Autocomplete.Data', value: params.value, extendedReadOnlyData: {valueSet: params.valueSet}},
      enabled: true,
      validators: params.validators
    } as Ngface.Autocomplete;
  }


  public static createRemoteGenericAutocomplete(input: Partial<{
    id: string;
    label: string;
    placeholder: string;
    value: Ngface.AbstractOption;
    validators: Ngface.Validator[];
    valueSet: Ngface.GenericValueSet<Ngface.AbstractOption>;
  }> = {}): Ngface.GenericAutocomplete<Ngface.AbstractOption>
  {
    const defaults = {
      id: '',
      label: 'undefined label',
      placeholder: '',
      //value: {id: '', type: '', texts: ['alma']},
      value: null,
      validators: [],
      valueSet: {remote: true, truncated: false, values: []}
    };

    const params = {...defaults, ...input};

    return {
      id: params.id,
      type: 'GenericAutocomplete',
      label: params.label,
      placeholder: params.placeholder,
      hint: '',
      data: {type: 'GenericAutocomplete.Data', value: params.value, extendedReadOnlyData: {valueSet: params.valueSet}},
      enabled: true,
      validators: params.validators
    } as Ngface.GenericAutocomplete<Ngface.AbstractOption>;
  }


  public static createButton(input: Partial<{
    id: string,
    label: string,
    style: Ngface.Button.Style,
    enabled: boolean
  }> = {}): Ngface.Button
  {
    const defaults = {
      id: '',
      label: 'undefined label',
      style: 'PRIMARY',
      enabled: true
    };

    const params = {...defaults, ...input};

    return {
      id: params.id,
      type: 'Button',
      label: params.label,
      style: params.style,
      enabled: params.enabled,
      options: null
    } as Ngface.Button;
  }


  public static createSelect(input: Partial<{
    id: string;
    label: string;
    options: { [index: string]: string };
    selected: string;
    validators: Ngface.Validator[];
  }> = {}): Ngface.Select
  {
    const defaults = {
      id: '',
      label: 'undefined label',
      options: {},
      validators: []
    };

    const params = {...defaults, ...input};

    return {
      id: params.id,
      type: 'Select',
      label: params.label,
      placeholder: params.label,
      hint: '',
      data: {type: 'Select.Data', options: params.options, selected: params.selected},
      enabled: true,
      validators: params.validators
    } as Ngface.Select;
  }


  public static createTitlebar(
    id: string,
    appTitle: string,
    version: string,
    menu: Ngface.Menu,
    actions: Ngface.Action[]
  ): Ngface.Titlebar
  {
    return {
      id: id,
      type: 'Titlebar',
      appTitle: appTitle,
      version: version,
      buildTime: '',
      menu: menu,
      actions: actions
    } as Ngface.Titlebar;
  }


  public static createAction(input: Partial<{
    id: string;
    label: string;
    text: string;
    textPlacement: TextPlacement;
    icon: string;
    enabled: boolean;
    badge: string;
    style: Action.Style;
    actions: Action[] | null;
    forceEnabled: boolean;
  }> = {}): Ngface.Action
  {
    const defaults = {
      textPlacement: 'AFTER',
      enabled: true,
      badge: '',
      style: 'BUTTON',
      actions: null,
      forceEnabled: false
    };

    const params = {...defaults, ...input};
    if (!params.text)
    {
      params.text = params.label;
    }

    return {
      id: params.id,
      label: params.label,
      text: params.text,
      textPlacement: params.textPlacement,
      icon: params.icon,
      enabled: params.enabled,
      badge: params.badge,
      style: params.style,
      actions: params.actions,
      forceEnabled: params.forceEnabled,
    } as Ngface.Action;
  }


  /**
   * Creates a read-only table from data already available on the client: without paging, sorting, filtering and selection.
   */
  public static createTable<T>(input: {
    id: string;
    columns: TableColumnInput[];
    rows: TableRowInput<T>[];
    total?: TableCellTexts;
  }): Ngface.Table<T>
  {
    return {
      id: input.id,
      type: 'Table',
      label: '',
      hint: '',
      enabled: true,
      data: {type: 'Table.Data', paginator: null, sorter: null, filtererMap: {}},
      columnGroups: {},
      columns: Object.fromEntries(input.columns.map(column => [column.id, this.createColumn(column)])),
      // The table displays the cells as HTML, but the total row as plain text
      rows: input.rows.map(row => this.createRow(row.id, input.columns, row.cells, text => this.escapeHtml(text))),
      totalRow: input.total ? this.createRow(null, input.columns, input.total, text => text) : null,
      selectMode: 'NONE',
      notification: null,
      countSelectedRows: 0
    } as Ngface.Table<T>;
  }


  private static createColumn(column: TableColumnInput): Ngface.Column
  {
    return {id: column.id, text: column.text, sortable: false, size: column.size ?? 'AUTO', textAlign: 'LEFT'};
  }


  private static createRow<T>(id: T, columns: TableColumnInput[], texts: TableCellTexts, encode: (text: string) => string): Ngface.Row<T>
  {
    return {
      id,
      cells: Object.fromEntries(columns.map(column => [column.id, {
        type: 'TextCell',
        value: encode(texts[column.id] ?? ''),
        label: '',
        style: column.wrap ? 'cell-wrap' : ''
      }])),
      additionalInfo: {},
      selected: false,
      disabled: false,
      idType: ''
    } as unknown as Ngface.Row<T>;
  }


  private static escapeHtml(text: string): string
  {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
