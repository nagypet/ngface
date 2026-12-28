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

import {Component, EventEmitter, inject, Inject, Injector, Input, LOCALE_ID, OnDestroy, OnInit, Output} from '@angular/core';
import {
  ControlValueAccessor,
  FormControl,
  FormGroupDirective,
  FormsModule,
  NG_VALUE_ACCESSOR,
  NgControl,
  NgForm,
  ReactiveFormsModule
} from '@angular/forms';
import {NumericFormatter} from '../../../numeric-formatter';
import {getLocaleNumberSymbol, NumberSymbol} from '@angular/common';
import {ErrorStateMatcher} from '@angular/material/core';
import {NumericInputFilterDirective} from '../../../directives/numeric-input-filter-directive';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {ResponsiveClassDirective} from '../../../directives/responsive-class-directive';
import {DateRangeValueChangeEvent} from '../../ngface-date-range-input/ngface-date-range-input.component';
import {debounceTime, Subject} from 'rxjs';

/** Error when invalid control is dirty, touched, or submitted. The control is the one bound to the component, not the inner ngModel. */
export class MyErrorStateMatcher implements ErrorStateMatcher
{
  private component: IntlNumericInputComponent;

  constructor(component: IntlNumericInputComponent)
  {
    this.component = component;
  }

  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean
  {
    return this.component.validationErrors !== null && (this.component.isTouchedOrDirty() || !!form?.submitted);
  }
}


@Component({
    // tslint:disable-next-line:component-selector
    selector: 'ngface-intl-numeric-input',
    templateUrl: './intl-numeric-input.component.html',
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            multi: true,
            useExisting: IntlNumericInputComponent
        }
    ],
    imports: [
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule,
        NumericInputFilterDirective,
        FormsModule,
        ResponsiveClassDirective
    ]
})
export class IntlNumericInputComponent implements ControlValueAccessor, OnInit, OnDestroy
{
  @Input()
  set precision(precision: number)
  {
    this._precision = precision;
    this.rewriteValue();
  }

  get precision(): number
  {
    return this._precision;
  }


  get digitGrouping(): boolean
  {
    return this._digitGrouping;
  }

  @Input()
  set digitGrouping(value: boolean)
  {
    this._digitGrouping = value;
  }

  constructor(@Inject(LOCALE_ID) public locale: string)
  {
  }

  @Input()
  label = '';

  @Input()
  placeholder = '';

  @Input()
  hint = '';

  @Input()
  required = false;

  // tslint:disable-next-line:variable-name
  private _precision = 0;
  // tslint:disable-next-line:variable-name
  private _digitGrouping = true;

  @Input()
  prefix = '';

  @Input()
  suffix = '';

  @Input()
  validationErrors: string | null = null;

  /** If true, the value is rounded to the displayed precision when the user enters a number */
  @Input()
  roundToPrecision = false;

  @Output()
  onValueChange: EventEmitter<number> = new EventEmitter();

  valueText = '';
  value?: number;

  private injector = inject(Injector);
  private ngControl: NgControl | null = null;

  private valueChangeSubject: Subject<number | undefined> = new Subject<number | undefined>();

  ngOnInit(): void
  {
    // Cannot be injected in the constructor, because the control itself depends on this value accessor
    this.ngControl = this.injector.get(NgControl, null, {self: true, optional: true});

    // A Subject-et debounceTime-mal figyeljük
    this.valueChangeSubject.pipe(
      debounceTime(1000)
    ).subscribe(value =>
    {
      this.onValueChange.emit(value);
    });
  }

  ngOnDestroy(): void
  {
    // A Subject erőforrás-felszabadítása
    this.valueChangeSubject.complete();
  }


  // tslint:disable-next-line:variable-name
  private _floatLabelControl = new FormControl('auto');
  get floatLabelControl(): FormControl
  {
    return this._floatLabelControl;
  }

  errorStateMatcher = new MyErrorStateMatcher(this);

  touched = false;
  disabled = false;

  onChangeFn = (value?: number) =>
  {
  };

  onTouchedFn = () =>
  {
  };

  registerOnChange(onChange: any): void
  {
    this.onChangeFn = onChange;
  }

  registerOnTouched(onTouched: any): void
  {
    this.onTouchedFn = onTouched;
  }


  /**
   * Converting ISO => intl
   */
  writeValue(value?: number): void
  {
    //console.log('writeValue: ' + value);
    this.value = value;
    this.rewriteValue(value);
  }


  rewriteValue(value?: number): void
  {
    let v: number | undefined;
    if (value !== undefined)
    {
      v = value;
    }
    else
    {
      v = this.value;
    }

    if (this.isNumber(v))
    {
      this.valueText = NumericFormatter.getFormattedValueAsText(v, this.precision, this.digitGrouping, this.locale);
    }
    else
    {
      this.valueText = '';
    }
  }


  /**
   * The value of an empty form control may be null or an empty string as well
   */
  private isNumber(value: unknown): value is number
  {
    return value !== null && value !== undefined && value !== '' && !isNaN(Number(value));
  }


  markAsTouched(): void
  {
    this.onTouchedFn();
    this.touched = true;
  }


  isTouchedOrDirty(): boolean
  {
    return this.ngControl ? !!(this.ngControl.touched || this.ngControl.dirty) : this.touched;
  }


  setDisabledState(disabled: boolean): void
  {
    this.disabled = disabled;
  }


  /**
   * Converting intl => ISO
   */
  onChange(): void
  {
    //console.log('onChange valueText: ' + this.valueText);
    this.markAsTouched();
    if (!this.disabled)
    {
      const localeSpecificValue: string = this.valueText;
      //console.log('localeSpecificValue: ' + localeSpecificValue);

      // Now remove digit grouping symbol and replace locale specific comma with dot
      const digitGroupingSymbol = getLocaleNumberSymbol(this.locale, NumberSymbol.Group);
      const decimalSymbol = getLocaleNumberSymbol(this.locale, NumberSymbol.Decimal);
      //console.log(`digitGroupingSymbol: ${digitGroupingSymbol}, decimalSymbol: ${decimalSymbol}`);
      // A pasted number may be grouped by any kind of space, not only by the one used in the locale
      const valueString = this.replaceAll(localeSpecificValue, digitGroupingSymbol, '').replace(/\s/g, '').replace(decimalSymbol, '.');
      //console.log('valueString: ' + valueString);

      const parsedValue = parseFloat(valueString);
      //console.log('parsedValue: ' + parsedValue);

      if (!isNaN(parsedValue))
      {
        this.value = this.roundToPrecision ? this.round(parsedValue) : parsedValue;
        this.onChangeFn(this.value);
      }
      else
      {
        this.value = undefined;
        this.onChangeFn(undefined);
      }
      this.valueChangeSubject.next(this.value);
    }
  }

  /**
   * Rounds with the formatter, so that the result is always the same as the displayed number
   */
  private round(value: number): number
  {
    if (this.precision === null || this.precision === undefined)
    {
      return value;
    }
    return Number(NumericFormatter.getFormattedValueAsText(value, this.precision, false, 'en-US'));
  }


  escapeRegExp(str: string): string
  {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // $& means the whole matched string
  }

  replaceAll(str: string, find: string, replace: string): string
  {
    return str.replace(new RegExp(this.escapeRegExp(find), 'g'), replace);
  }


  /**
   * Formatting model value to intl format
   */
  onBlur(): void
  {
    this.markAsTouched();
    if (!this.valueText)
    {
      return;
    }

    this.rewriteValue();
  }
}
