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

import {BehaviorSubject, Observable, Subscription} from 'rxjs';
import {Ngface} from '../../ngface-models';
import {GenericValueSetItem} from '../types';
import {map} from 'rxjs/operators';
import {DistinctBehaviorSubject} from '../../utils/distinct-behavior-subject';
import {DEFAULT_NGFACE_TEXTS, NgfaceTexts} from '../../ngface-texts';


export class GenericAutocompleteValueSetProvider
{
  private _valueSetItems: Ngface.GenericValueSet.Item<Ngface.AbstractOption>[] = [];
  private _searchText: BehaviorSubject<string> = new BehaviorSubject<string>('');
  private _multiselect: boolean = false;
  private _searchTextSubscription?: Subscription;


  constructor(private texts: Readonly<NgfaceTexts> = DEFAULT_NGFACE_TEXTS)
  {
  }


  set setMultiselect(value: boolean)
  {
    this._multiselect = value;
  }


  private _remote = false;


  public isRemote(): boolean
  {
    return this._remote;
  }


  private _truncated = false;


  // BehaviorSubject for filteredOptions: this is what we see in the list
  private _filteredOptions$: DistinctBehaviorSubject<GenericValueSetItem[]> = new DistinctBehaviorSubject<GenericValueSetItem[]>([],
    (a, b) => JSON.stringify(a) === JSON.stringify(b));
  get filteredOptions$(): Observable<GenericValueSetItem[]>
  {
    return this._filteredOptions$.asObservable();
  }


  // This is the filtered ValueSet for send to other components
  private _valueSet$: DistinctBehaviorSubject<Ngface.GenericValueSet<Ngface.AbstractOption> | undefined> = new DistinctBehaviorSubject<Ngface.GenericValueSet<Ngface.AbstractOption> | undefined>(undefined,
    (a, b) => JSON.stringify(a) === JSON.stringify(b));
  get valueSet$(): Observable<Ngface.GenericValueSet<Ngface.AbstractOption> | undefined>
  {
    return this._valueSet$.asObservable();
  }


  private valueSetNext(items: Ngface.GenericValueSet.Item<Ngface.AbstractOption>[])
  {
    this._valueSet$.next({remote: this._remote, truncated: this._truncated, values: items});
    this._filteredOptions$.next(this.addMasterSelect(items ?? [], this._truncated ?? false));
  }


  set valueSet(valueSet: Ngface.GenericValueSet<Ngface.AbstractOption>)
  {
    // The backend sends an item without value if there are no options
    this._valueSetItems = (valueSet.values ?? []).filter(item => item.value);
    this._truncated = valueSet?.truncated ?? false;
    this._remote = valueSet?.remote ?? false;

    if (!valueSet.remote)
    {
      if (!this._searchTextSubscription)
      {
        this._searchTextSubscription = this._searchText.pipe(
          map(i => this.filter(i || ''))
        ).subscribe(filtered =>
        {
          this.valueSetNext(filtered ?? []);
        });
      }
      let items = this.filter(this._searchText.value);
      this.valueSetNext(items);
    }
    else
    {
      this.valueSetNext(this._valueSetItems);
    }
  }


  private addMasterSelect(items: Ngface.GenericValueSet.Item<Ngface.AbstractOption>[], truncated: boolean): GenericValueSetItem[]
  {
    const valueSetItems: GenericValueSetItem[] = items.map(item => ({
      masterSelect: false,
      id: item.value.id,
      value: item.value,
      selected: item.selected,
      selectable: true
    }));

    if (this._multiselect)
    {
      valueSetItems.unshift(this.createInfoItem('__master__', this.texts.selectAll, {masterSelect: true, selected: true, selectable: true}));
    }

    if (truncated)
    {
      valueSetItems.push(this.createInfoItem('__truncated__', this.texts.listTruncated, {masterSelect: false, selected: false, selectable: false}));
    }

    return valueSetItems;
  }


  /** An item of the list which is not an option sent by the backend */
  private createInfoItem(id: string, text: string,
                         flags: Pick<GenericValueSetItem, 'masterSelect' | 'selected' | 'selectable'>): GenericValueSetItem
  {
    return {id, value: {id, texts: [text]} as Ngface.AbstractOption, ...flags};
  }


  /** The lines to be displayed for an option */
  getTexts(option: Ngface.AbstractOption): string[]
  {
    return option.texts ?? [this.texts.blanks];
  }


  get valueSet(): Ngface.GenericValueSet<Ngface.AbstractOption> | undefined
  {
    return this._valueSet$.value;
  }


  set searchText(value: string)
  {
    this._searchText.next(value);
  }


  private filter(searchText: string): Ngface.GenericValueSet.Item<Ngface.AbstractOption>[]
  {
    const filterValue = searchText.toLowerCase();
    if (!this._valueSetItems)
    {
      return [];
    }
    return this._valueSetItems.filter(item =>
      this.getTexts(item.value).some(text => text.toLowerCase().includes(filterValue))
    );
  }


  selectAll(value: boolean)
  {
    var items = this._valueSet$.value?.values;
    if (items)
    {
      items.forEach(c => c.selected = value);
      // since we are changing the values of the BehaviorSubject, the valueSetNext will not emit any change on the _valueSet$, which is
      // the intended behavior.
      this.valueSetNext(items);
    }
  }


  select(id: string, value: boolean)
  {
    var items = this._valueSet$.value?.values;
    if (items)
    {
      items.filter(c => c.value.id === id).forEach(c => c.selected = value);
      // since we are changing the values of the BehaviorSubject, the valueSetNext will not emit any change on the _valueSet$, which is
      // the intended behavior.
      this.valueSetNext(items);
    }
  }


  hasSelectableOption(): boolean
  {
    return this._filteredOptions$.value.some(option => !option.masterSelect && option.selectable);
  }


  isAnySelected()
  {
    var items = this._valueSet$.value?.values;
    return !!items?.find(r => r.selected);
  }


  isAllSelected()
  {
    if (this._truncated)
    {
      return false;
    }

    return this.isAllVisibleSelected();
  }


  isAllVisibleSelected()
  {
    var items = this._valueSet$.value?.values;
    return !items?.find(r => !r.selected);
  }
}
