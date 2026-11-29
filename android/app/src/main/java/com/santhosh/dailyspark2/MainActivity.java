package com.santhosh.dailyspark2;

import android.os.Bundle;
import android.content.Intent;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  protected void onCreate(Bundle savedInstanceState) {
    SplashScreen.installSplashScreen(this);
    registerPlugin(BiometricsPlugin.class);
    registerPlugin(WidgetRefreshPlugin.class);
    registerPlugin(FolderBackupPlugin.class);
    super.onCreate(savedInstanceState);
    handleWidget(getIntent());
  }
  @Override protected void onNewIntent(Intent intent) {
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
