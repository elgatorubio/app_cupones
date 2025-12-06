import { Injectable } from '@angular/core';
import { Coupon, ICouponData } from '../models/cupon.model';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root',
})
export class CouponService {
  private readonly DDR_KEY: string = 'ddr_key_coupons';

  async getCoupons(): Promise<Coupon[]> {
    const couponsData: ICouponData[] | null = await this.recoverCoupons();

    if (couponsData) {
      return this.processCoupon(couponsData);
    }

    return fetch('./assets/data/coupons.json')
      .then(async (res: Response) => {
        const couponsData: ICouponData[] = await res.json();
        const coupons: Coupon[] = this.processCoupon(couponsData);
        coupons.forEach((coupon) => (coupon.active = false));
        return coupons;
      })
      .catch(() => {
        return [];
      });
  }

  processCoupon(couponsData: ICouponData[]): Coupon[] {
    const coupons: Coupon[] = [];
    for (const couponData of couponsData) {
      const coupon = new Coupon(couponData);
      coupons.push(coupon);
    }
    return coupons;
  }

  saveCoupons(coupons: Coupon[]): void {
    const couponsData: ICouponData[] = coupons.map((coupon: Coupon) =>
      coupon.toCouponData()
    );

    Preferences.set({
      key: this.DDR_KEY,
      value: JSON.stringify(couponsData),
    });
  }

  async recoverCoupons(): Promise<ICouponData[] | null> {
    const couponsPreferences = await Preferences.get({ key: this.DDR_KEY });
    if (couponsPreferences.value) {
      return JSON.parse(couponsPreferences.value) as ICouponData[];
    }
    return null;
  }
}