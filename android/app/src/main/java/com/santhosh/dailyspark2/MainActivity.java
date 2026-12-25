package com.santhosh.dailyspark2;

import android.graphics.Color;
import android.os.Bundle;
import android.content.Intent;
import android.view.View;
import android.view.Window;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  protected void onCreate(Bundle savedInstanceState) {
    SplashScreen.installSplashScreen(this);
    registerPlugin(BiometricsPlugin.class);
    registerPlugin(WidgetRefreshPlugin.class);
    registerPlugin(FolderBackupPlugin.class);
    super.onCreate(savedInstanceState);
    applySystemBarStyle();
    handleWidget(getIntent());
  }

  private void applySystemBarStyle() {
    Window window = getWindow();
    if (window == null) return;
    View decorView = window.getDecorView();
    window.setStatusBarColor(Color.parseColor("#F3F2EE"));
    window.setNavigationBarColor(Color.parseColor("#F3F2EE"));
    WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, decorView);
    if (controller != null) {
      controller.setAppearanceLightStatusBars(true);
      controller.setAppearanceLightNavigationBars(true);
    }
  }

  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);
    handleWidget(intent);
  }

  private void handleWidget(Intent intent) {
    if (intent != null && TodayWidgetProvider.ACTION_CHECKIN_HABIT.equals(intent.getAction())) {
      WidgetActions.enqueue(this, intent);
      intent.setAction(null);
    }
  }
}
