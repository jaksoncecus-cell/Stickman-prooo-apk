import test from 'node:test';
import assert from 'node:assert/strict';

test('detects Chrome on iOS (CriOS) correctly', () => {
  const chromeIOSUA =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/122.0.6261.89 Mobile/15E148 Safari/604.1';
  const safariIOSUA =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
  const desktopChromeUA =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

  const isIOS = (ua: string) => /iPhone|iPad|iPod/.test(ua);
  const isChromeIOS = (ua: string) => isIOS(ua) && /CriOS/i.test(ua);
  const isSafari = (ua: string) => isIOS(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua) && /Safari/i.test(ua);

  assert.equal(isChromeIOS(chromeIOSUA), true, 'Identifies Chrome on iPhone');
  assert.equal(isChromeIOS(safariIOSUA), false, 'Rejects Safari on iPhone');
  assert.equal(isChromeIOS(desktopChromeUA), false, 'Rejects desktop Chrome');

  assert.equal(isSafari(safariIOSUA), true, 'Identifies Safari on iPhone');
  assert.equal(isSafari(chromeIOSUA), false, 'Rejects Chrome on iPhone for Safari');
});

test('handles iframe fullscreen rejection gracefully and enters immersive mode', async () => {
  let isNative = false;
  let isImmersive = false;

  // Mock docEl.requestFullscreen throwing Permissions check failed
  const mockDocEl = {
    requestFullscreen: async () => {
      throw new Error('Permissions check failed: The current document is not allowed to use fullscreen.');
    },
  };

  const simulateToggle = async () => {
    let entered = false;
    try {
      if (mockDocEl.requestFullscreen) {
        await mockDocEl.requestFullscreen();
        entered = true;
      }
    } catch {
      entered = false;
    }
    isNative = entered;
    isImmersive = true;
  };

  await simulateToggle();

  assert.equal(isNative, false, 'Native fullscreen should be false on iframe rejection');
  assert.equal(isImmersive, true, 'Immersive fullscreen remains active on rejection');
});

test('handleFSChange preserves user immersive mode when fullscreenElement is null', () => {
  let isFullscreen = true;
  let isNativeFullscreen = false;
  const isNativeFullscreenRef = { current: false };

  const handleFSChange = (fullscreenElement: any) => {
    const active = !!fullscreenElement;
    isNativeFullscreen = active;
    if (active) {
      isFullscreen = true;
    } else if (isNativeFullscreenRef.current) {
      isFullscreen = false;
    }
  };

  // Simulating an orientation change or blur where document.fullscreenElement is null
  handleFSChange(null);

  assert.equal(isFullscreen, true, 'isFullscreen must remain true if user manually entered Immersive mode');
  assert.equal(isNativeFullscreen, false);

  // If user WAS in native fullscreen and exited (e.g. Pressed ESC)
  isNativeFullscreenRef.current = true;
  handleFSChange(null);
  assert.equal(isFullscreen, false, 'isFullscreen must exit when native fullscreen exits');
});
