import { Component, inject } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent ,IonRow, IonCol , IonText, IonGrid} from '@ionic/angular/standalone';
import { QRCodeComponent } from 'angularx-qrcode';
import { CouponService } from 'src/app/services/coupon.service';
import { Coupon } from 'src/app/models/cupon.model';
import { ScreenBrightness ,GetBrightnessReturnValue } from '@capacitor-community/screen-brightness';
import { Platform } from '@ionic/angular'
import { App } from '@capacitor/app';


@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent , IonGrid , IonRow ,IonCol,IonText, QRCodeComponent]
})
export class Tab2Page {

  constructor() {}
  private platform: Platform = inject(Platform);
  private couponService: CouponService = inject(CouponService);
  private currentBrightness!:GetBrightnessReturnValue;
  QRCode!: string;

  async ionViewWillEnter(){
    if(this.platform.is('desktop')){
       this.currentBrightness = await ScreenBrightness.getBrightness();
       this.setMaxBrightness();
       if(this.platform.is('ios')){
          App.addListener('appStateChange', (state) => {
            if (!state.isActive) 
              this.setMaxBrightness();
            else
              this.restoreBrightness();
          });
       }
    }
    const coupons: Coupon[] = await this.couponService.getCoupons();

    const couponsActive: Coupon[] = coupons.filter((coupon:Coupon) => coupon.active);
    this.QRCode =couponsActive.length>0? JSON.stringify(couponsActive):'';
  }
  
  setMaxBrightness(){
    ScreenBrightness.setBrightness({ brightness: 1 });
  }

  restoreBrightness(){
    ScreenBrightness.setBrightness({ brightness: this.currentBrightness.brightness });
  }

  ionViewWillLeave(){
    if(this.platform.is('desktop')){
      this.restoreBrightness();
      App.removeAllListeners();
    }
  }

}
