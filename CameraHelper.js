// CameraHelper.js - Simplified Camera Access for Web
// Provides safe, fallback-enabled camera streaming for web browsers

export const CameraHelper = {
    // Check if camera is available
    isCameraAvailable: () => {
        if (typeof window === 'undefined') return false;
        return !!(
            navigator.mediaDevices &&
            navigator.mediaDevices.getUserMedia
        );
    },

    // Request camera permission and return stream
    requestCamera: async () => {
        try {
            if (!CameraHelper.isCameraAvailable()) {
                console.warn('Camera not available in this browser');
                return null;
            }

            const constraints = {
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'environment',
                },
                audio: false,
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            console.log('Camera stream obtained successfully');
            return stream;
        } catch (error) {
            console.error('Camera access error:', error);
            if (error.name === 'NotAllowedError') {
                console.warn('Camera permission denied by user');
            } else if (error.name === 'NotFoundError') {
                console.warn('No camera found on device');
            }
            return null;
        }
    },

    // Stop camera stream safely
    stopCamera: (stream) => {
        if (!stream) return;
        try {
            stream.getTracks().forEach(track => {
                track.stop();
                console.log(`${track.kind} track stopped`);
            });
        } catch (error) {
            console.error('Error stopping camera:', error);
        }
    },

    // Attach stream to video element
    attachStreamToVideo: (videoElement, stream) => {
        if (!videoElement || !stream) return false;
        try {
            videoElement.srcObject = stream;
            return true;
        } catch (error) {
            console.error('Error attaching stream:', error);
            return false;
        }
    },

    // Get camera permission status
    getCameraPermissionStatus: async () => {
        if (!CameraHelper.isCameraAvailable()) {
            return 'unavailable';
        }

        try {
            const result = await navigator.permissions.query({ name: 'camera' });
            return result.state; // 'granted', 'denied', or 'prompt'
        } catch (error) {
            console.warn('Could not query camera permission:', error);
            return 'unknown';
        }
    },
};

export default CameraHelper;
