package id.famsafe.sentinel;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(FamSafeNativePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
