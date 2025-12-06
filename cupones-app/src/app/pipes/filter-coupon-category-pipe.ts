import { Pipe, PipeTransform } from '@angular/core';
import { Coupon } from '../models/cupon.model';

@Pipe({
  name: 'filterCouponCategory',
  standalone: true
})
export class FilterCouponCategoryPipe implements PipeTransform {

  transform(coupons: Coupon[], category:string): Coupon[] {
    return coupons.filter(coupon => coupon.category === category);
  }

}
