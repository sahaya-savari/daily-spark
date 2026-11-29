package com.santhosh.dailyspark2;

import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Biometrics")
public class BiometricsPlugin extends Plugin {
    private boolean authenticating = false;
    @PluginMethod public void isAvailable(PluginCall call) {
        int status = BiometricManager.from(getContext()).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG);
        JSObject result = new JSObject();
        result.put("has", status == BiometricManager.BIOMETRIC_SUCCESS);
        result.put("reason", status == BiometricManager.BIOMETRIC_SUCCESS ? "available" :
            status == BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED ? "not_enrolled" : "unavailable");
        call.resolve(result);
    }
    @PluginMethod public void verifyIdentity(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (authenticating) { call.reject("Authentication already in progress", "BUSY"); return; }
            if (BiometricManager.from(getContext()).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG) != BiometricManager.BIOMETRIC_SUCCESS) {
                call.reject("Enroll a fingerprint or supported face in Android settings first.", "UNAVAILABLE"); return;
            }
            authenticating = true;
            BiometricPrompt prompt = new BiometricPrompt(getActivity(), ContextCompat.getMainExecutor(getContext()), new BiometricPrompt.AuthenticationCallback() {
                @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                    authenticating = false;
                    call.resolve();
                }
                @Override public void onAuthenticationError(int code, CharSequence message) {
                    authenticating = false;
                    call.reject(message.toString(), "AUTH_" + code);
                }
            });
            prompt.authenticate(new BiometricPrompt.PromptInfo.Builder()
                .setTitle("Daily Spark")
                .setSubtitle(call.getString("reason", "Unlock your habits"))
                .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG)
                .setNegativeButtonText("Use app PIN")
                .build());
        });
    }
}
