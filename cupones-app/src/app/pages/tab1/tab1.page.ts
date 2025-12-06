import { CapacitorBarcodeScannerScanResult} from './../../../../node_modules/@capacitor/barcode-scanner/dist/esm/definitions';
import { NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonSegment, IonSegmentButton, IonLabel,
  IonGrid, IonRow, IonCol,
  IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonImg,IonIcon,IonItem
} from '@ionic/angular/standalone';
import { cameraOutline } from 'ionicons/icons';
import { FilterCouponCategoryPipe } from 'src/app/pipes/filter-coupon-category-pipe';
import { Coupon , ICouponData } from 'src/app/models/cupon.model';
import { CapacitorBarcodeScanner ,CapacitorBarcodeScannerTypeHint} from '@capacitor/barcode-scanner';
import { CouponService } from './../../services/coupon.service';
import { ToastService } from 'src/app/services/toast.service';

@Component({
  selector: 'app-tab1',
  standalone: true,
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonSegment, IonSegmentButton, IonLabel,
    IonGrid, IonRow, IonCol,
    IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle,
    IonImg,
    FilterCouponCategoryPipe,IonItem,IonIcon
  ],
})
export class Tab1Page {
  private couponService = inject(CouponService);
  private toastService: ToastService = inject(ToastService);
  coupons: Coupon[] = [];
  segment: 'candies' | 'drinks' | 'meats' = 'candies';

  async ionViewWillEnter() {
    this.coupons = await this.couponService.getCoupons();
  }
  changeActive(coupon:Coupon){
    coupon.active = !coupon.active;
    this.couponService.saveCoupons(this.coupons);
  }
  startCamera(){
    CapacitorBarcodeScanner.scanBarcode({
      hint: CapacitorBarcodeScannerTypeHint.QR_CODE
    })
    .then((resultBarcode: CapacitorBarcodeScannerScanResult) =>{
      console.log('Result Barcode: ');
      if(resultBarcode.ScanResult){
        try{
        const couponData: ICouponData = JSON.parse(resultBarcode.ScanResult);
        const coupon = new Coupon(couponData);
        if(coupon.isValid()){//asegurando que el cupón es válido
          const couponExist = this.coupons.some((c:Coupon) => c.isEqual(coupon));
          if(!couponExist){//validando duplicidad
            this.coupons=[...this.coupons,coupon];
            //guardar los cupones
            this.couponService.saveCoupons(this.coupons);
            this.toastService.showToast('Cupón agregado');
          }
          else{
            this.toastService.showToast('el Cupón ya existen');
          }
        }
        else{
          this.toastService.showToast('Cupón inválido');
        }
        
      }catch (error){
        console.error(error);
        this.toastService.showToast("QR error");
      }
    }
    });
  }
}