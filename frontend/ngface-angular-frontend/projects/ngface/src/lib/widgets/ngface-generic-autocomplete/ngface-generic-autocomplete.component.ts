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

import {Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChange, ViewChild} from '@angular/core';
import {InputBaseComponent, MyErrorStateMatcher} from '../input-base.component';
import {Ngface} from '../../ngface-models';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatOptionModule} from '@angular/material/core';
import {MatSelectModule} from '@angular/material/select';
import {AsyncPipe} from '@angular/common';
import {AbstractControl, FormControl, FormGroupDirective, NgForm, ReactiveFormsModule, ValidatorFn} from '@angular/forms';
import {MatAutocomplete, MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatInputModule} from '@angular/material/input';
import {DebounceInputDirective} from '../../directives/debounce-input-directive';
import {A11yModule} from '@angular/cdk/a11y';
import {ResponsiveClassDirective} from '../../directives/responsive-class-directive';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatIconModule} from '@angular/material/icon';
import {MatButtonModule} from '@angular/material/button';
import {GenericValueSetItem} from '../types';
import {Subscription} from 'rxjs';
import {GenericAutocompleteValueSetProvider} from './generic-autocomplete-value-set-provider';

export interface GenericAutocompleteRequest
{
  widgetId: string;
  searchText: string;
  valueSetProvider: GenericAutocompleteValueSetProvider;
}


export interface GenericAutocompleteValueChangeEvent
{
  widgetId: string;
  /** null if the user has dropped the previous selection */
  value: Ngface.AbstractOption | null;
}


export interface GenericAutocompleteValueSetChangeEvent
{
  widgetId: string;
  searchText: string;
  valueSet: Ngface.GenericValueSet<Ngface.AbstractOption>;
  selectionChanged: boolean;
}


/** While the user is typing, the option is not selected yet, but this is not an error to be displayed */
class OptionErrorStateMatcher extends MyErrorStateMatcher
{
  override isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean
  {
    return typeof control?.value !== 'string' && super.isErrorState(control, form);
  }
}


/**
 * An autocomplete for structured options. In single-select mode the value of the form control is the selected option itself, and not
 * its text, because the text may be ambiguous. The control holds a text only while the user is typing: when leaving the field without
 * selecting an option, the field will be cleared. In multi-select mode the control holds the search text.
 */
@Component({
    selector: 'ngface-generic-autocomplete',
    templateUrl: './ngface-generic-autocomplete.component.html',
    imports: [
        MatFormFieldModule,
        MatOptionModule,
        MatSelectModule,
        ReactiveFormsModule,
        MatAutocompleteModule,
        MatInputModule,
        AsyncPipe,
        DebounceInputDirective,
        A11yModule,
        ResponsiveClassDirective,
        MatCheckboxModule,
        MatIconModule,
        MatButtonModule,
    ]
})
export class NgfaceGenericAutocompleteComponent extends InputBaseComponent implements OnChanges, OnDestroy
{
  @Input()
  multiselect = false;

  @Input()
  clearable = false;

  @Output()
  onAutocompleteRequest: EventEmitter<GenericAutocompleteRequest> = new EventEmitter();

  // Only in single-select mode
  @Output()
  onValueChange: EventEmitter<GenericAutocompleteValueChangeEvent> = new EventEmitter();

  // Only in multi-select mode
  @Output()
  onValueSetChange: EventEmitter<GenericAutocompleteValueSetChangeEvent> = new EventEmitter();


  protected valueSetProvider = new GenericAutocompleteValueSetProvider(this.ngfaceTexts);

  @ViewChild('input') private input!: ElementRef<HTMLInputElement>;
  @ViewChild(MatAutocomplete) private autocomplete!: MatAutocomplete;

  /** The last value known by the listeners of onValueChange */
  private reportedOption: Ngface.AbstractOption | null = null;

  private subscriptions = new Array<Subscription | undefined>();


  /** The text displayed in the input field. The value is a string while the user is typing. */
  displayValue = (value: Ngface.AbstractOption | string | null): string =>
  {
    if (!value || typeof value === 'string')
    {
      return value || '';
    }
    return this.valueSetProvider.getTexts(value)[0] ?? '';
  };


  constructor()
  {
    super();
    this.errorStateMatcher = new OptionErrorStateMatcher();

    this.subscriptions.push(this.valueSetProvider.valueSet$.subscribe(valueSet =>
    {
      this.emitValueSetChange(valueSet, false);
    }));
  }


  override ngOnChanges(changes: { [propName: string]: SimpleChange }): void
  {
    super.ngOnChanges(changes);

    if (this.isWidgetChanged(changes))
    {
      this.reportedOption = this.getSelectedOption();
    }

    // The change of any other input must not overwrite the options loaded from the backend
    if (this.isWidgetChanged(changes) || changes['multiselect'])
    {
      // Must be set first, because the list is built when setting the value set
      this.valueSetProvider.setMultiselect = this.multiselect;
      this.valueSetProvider.valueSet = this.getData().data.extendedReadOnlyData.valueSet;
    }
  }


  ngOnDestroy(): void
  {
    this.subscriptions.forEach(i =>
    {
      if (i)
      {
        i.unsubscribe();
      }
    });
  }


  getData(): Ngface.GenericAutocomplete<Ngface.AbstractOption>
  {
    const widget = this.formdata?.widgets[this.widgetid];
    if (!widget || widget?.type !== 'GenericAutocomplete')
    {
      return {
        type: 'GenericAutocomplete',
        data: {
          type: 'GenericAutocomplete.Data',
          value: null,
          extendedReadOnlyData: {valueSet: {remote: false, truncated: false, values: []}}
        },
        placeholder: 'widget id: ' + this.widgetid,
        label: 'undefined label',
        validators: [],
        enabled: false,
        id: '',
        hint: ''
      };
    }
    return this.formdata?.widgets[this.widgetid] as Ngface.GenericAutocomplete<Ngface.AbstractOption>;
  }


  /** Returns null while the user is typing and in multi-select mode */
  getSelectedOption(): Ngface.AbstractOption | null
  {
    const value = this.formControl.value;
    return value && typeof value === 'object' ? value : null;
  }


  /** The first line may be ambiguous, so all lines of the selected option are displayed in the tooltip */
  getTooltip(): string
  {
    const option = this.getSelectedOption();
    return option ? this.valueSetProvider.getTexts(option).join('\n') : '';
  }


  /** The constraints apply to the text of the selected option */
  protected override createNgValidators(validator: Ngface.Validator): ValidatorFn[]
  {
    return super.createNgValidators(validator).map(ngValidator =>
      (control: AbstractControl) => ngValidator(new FormControl(this.getTextToValidate(control.value))));
  }


  private getTextToValidate(value: Ngface.AbstractOption | string | null): string | null
  {
    const isTyping = !this.multiselect && typeof value === 'string';
    return isTyping ? null : this.displayValue(value);
  }


  onSearchTextChange($event: string): void
  {
    this.reportValueChange();
    this.search($event);
  }


  private search(searchText: string): void
  {
    if (this.valueSetProvider.isRemote())
    {
      this.onAutocompleteRequest.emit({widgetId: this.widgetid, searchText, valueSetProvider: this.valueSetProvider});
    }
    else
    {
      this.valueSetProvider.searchText = searchText;
    }
  }


  onOptionSelected(): void
  {
    this.reportValueChange();
  }


  private reportValueChange(): void
  {
    const option = this.getSelectedOption();
    if (!this.multiselect && option?.id !== this.reportedOption?.id)
    {
      this.reportedOption = option;
      this.onValueChange.emit({widgetId: this.widgetid, value: option});
    }
  }


  onClick(): void
  {
    if (this.valueSetProvider.isRemote())
    {
      this.search(this.displayValue(this.formControl.value));
    }
  }


  onClearClicked($event: MouseEvent): void
  {
    $event.stopPropagation();
    this.clear();
  }


  /** If the list is open, the user may be just clicking on an option */
  onBlur(): void
  {
    if (!this.autocomplete.isOpen)
    {
      this.clearTypedText();
    }
  }


  /** The list is also closed when there are no matching options, but the user is still typing then */
  onListClosed(): void
  {
    if (!this.input.nativeElement.matches(':focus'))
    {
      this.clearTypedText();
    }
  }


  private clearTypedText(): void
  {
    if (!this.multiselect && typeof this.formControl.value === 'string')
    {
      this.clear();
    }
  }


  private clear(): void
  {
    this.formControl.setValue(null);
    this.valueSetProvider.searchText = '';
    this.reportValueChange();
  }


  isAnySelected(valueSetItem: GenericValueSetItem): boolean
  {
    if (!valueSetItem.masterSelect)
    {
      return valueSetItem.selected;
    }
    else
    {
      return this.valueSetProvider.isAnySelected();
    }
  }


  isAllSelected(valueSetItem: GenericValueSetItem): boolean
  {
    if (!valueSetItem.masterSelect)
    {
      return valueSetItem.selected;
    }
    else
    {
      return this.valueSetProvider.isAllSelected();
    }
  }


  isCheckBoxEnabled(valueSetItem: GenericValueSetItem): boolean
  {
    return valueSetItem.masterSelect ? this.valueSetProvider.hasSelectableOption() : valueSetItem.selectable;
  }


  onCheckBoxClicked(choice: GenericValueSetItem, $event: boolean): void
  {
    this.onItemSelected(choice, $event);
  }


  onItemSelected(choice: GenericValueSetItem, b?: boolean): void
  {
    const newValue = b ?? !choice.selected;
    if (choice.masterSelect)
    {
      this.valueSetProvider.selectAll(newValue);
    }
    else
    {
      this.valueSetProvider.select(choice.id, newValue);
    }

    this.emitValueSetChange(this.valueSetProvider.valueSet, true);
  }


  private emitValueSetChange(valueSet: Ngface.GenericValueSet<Ngface.AbstractOption> | undefined, selectionChanged: boolean): void
  {
    if (this.multiselect && valueSet)
    {
      this.onValueSetChange.emit({
        widgetId: this.widgetid,
        searchText: this.displayValue(this.formControl.value),
        valueSet,
        selectionChanged
      });
    }
  }
}
