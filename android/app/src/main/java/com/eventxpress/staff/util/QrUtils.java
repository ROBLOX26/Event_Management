package com.eventxpress.staff.util;

import android.graphics.Bitmap;
import android.graphics.Color;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.WriterException;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;

import java.text.NumberFormat;
import java.util.Locale;

public final class QrUtils {

    private static final Locale INDIA = new Locale("en", "IN");

    private QrUtils() {}

    public static Bitmap generateQrBitmap(String payload, int sizePx) {
        try {
            BitMatrix matrix = new QRCodeWriter().encode(payload, BarcodeFormat.QR_CODE, sizePx, sizePx);
            Bitmap bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.RGB_565);
            for (int x = 0; x < sizePx; x++) {
                for (int y = 0; y < sizePx; y++) {
                    bmp.setPixel(x, y, matrix.get(x, y) ? Color.parseColor("#1B1B3A") : Color.parseColor("#FFFFFF"));
                }
            }
            return bmp;
        } catch (WriterException e) {
            return null;
        }
    }

    public static String formatMoney(double amount) {
        return NumberFormat.getCurrencyInstance(INDIA).format(amount);
    }

    public static String formatDate(String iso) {
        if (iso == null || iso.length() < 16) return iso != null ? iso : "-";
        return iso.replace("T", " ").substring(0, 16);
    }

    public static double estimateTotal(String category, double unitPrice, int seatCount) {
        double gross = unitPrice * seatCount;
        if (seatCount <= 0) return 0;
        if ("CONFERENCE".equalsIgnoreCase(category)) {
            return seatCount >= 4 ? gross * 0.90 : gross;
        }
        if ("WORKSHOP".equalsIgnoreCase(category)) {
            double base = seatCount >= 4 ? gross * 0.90 : gross;
            return base + (150.0 * seatCount);
        }
        if ("CONCERT".equalsIgnoreCase(category)) {
            return gross * 1.05;
        }
        if ("HACKATHON".equalsIgnoreCase(category)) {
            return seatCount >= 3 ? gross * 0.80 : gross;
        }
        return gross;
    }
}
