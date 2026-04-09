import { IconSymbol } from '@/components/ui/icon-symbol';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';


export default function CourseWebViewScreen() {
  const { courseData } = useLocalSearchParams();
  const router = useRouter();
  const webViewRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const courseInfo = courseData ? JSON.parse(courseData as string) : {};

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <style>
        body {
          font-family: -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background-color: #0f172a;
          color: #f8fafc;
          margin: 0;
          padding: 24px;
        }
        h1 {
          color: #f8fafc;
          font-size: 28px;
          font-weight: 800;
          line-height: 1.2;
          margin-bottom: 24px;
        }
        .course-card {
          background-color: #1e293b;
          border-radius: 20px;
          padding: 24px;
          border: 1px solid #334155;
          box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.2);
        }
        p {
          color: #cbd5e1;
          line-height: 1.6;
          font-size: 16px;
        }
        .module {
          background-color: #0f172a;
          border-radius: 12px;
          padding: 16px;
          margin-top: 16px;
          border: 1px solid #334155;
        }
        .module-title {
          font-weight: bold;
          color: #3b82f6;
          margin-bottom: 8px;
        }
        button {
          background-color: #3b82f6;
          color: white;
          border: none;
          padding: 16px 24px;
          border-radius: 12px;
          font-size: 16px;
          font-weight: bold;
          margin-top: 24px;
          width: 100%;
          cursor: pointer;
          transition: all 0.2s;
        }
        button:active {
          transform: scale(0.98);
          opacity: 0.9;
        }
        .success-banner {
          display: none;
          background-color: #10b981;
          color: white;
          padding: 16px;
          border-radius: 12px;
          margin-top: 24px;
          font-weight: bold;
          text-align: center;
          font-size: 16px;
          box-shadow: 0 4px 6px -1px rgb(16 185 129 / 0.4);
        }
      </style>
    </head>
    <body>
      <h1 id="course-title">Preparing content...</h1>
      <div class="course-card">
        <p id="course-desc">Please wait while we set up your learning environment.</p>

        <div class="module">
          <div class="module-title">Module 1: Getting Started</div>
          <p style="margin: 0; font-size: 14px;">Introduction to the core concepts.</p>
        </div>

        <button id="action-btn" onclick="completeModule()">Mark Module 1 as Complete</button>
        <div id="success" class="success-banner">✨ Module Completed Successfully!</div>
      </div>

      <script>
        document.addEventListener("message", function(event) {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'INJECT_COURSE') {
              document.getElementById('course-title').innerText = data.payload.title || data.payload.name || 'Course Content';
              document.getElementById('course-desc').innerText = data.payload.description || 'Ready for you to dive in.';
            }
          } catch(e) {}
        });

        function completeModule() {
          document.getElementById('success').style.display = 'block';
          document.getElementById('action-btn').style.display = 'none';

          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'MODULE_COMPLETED',
              moduleId: 1
            }));
          }
        }
      </script>
    </body>
    </html>
  `;

  const onMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'MODULE_COMPLETED') {
        console.log('Module completed from WebView:', data.moduleId);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const injectCourseData = () => {
    setLoading(false);
    const script = `
      document.dispatchEvent(new MessageEvent('message', {
        data: JSON.stringify({
          type: 'INJECT_COURSE',
          payload: ${JSON.stringify(courseInfo)}
        })
      }));
      true;
    `;
    webViewRef.current?.injectJavaScript(script);
  };

  return (
    <View className="flex-1 bg-slate-900">
      <View className="pt-14 pb-4 px-4 bg-slate-900 flex-row items-center border-b border-slate-800 z-10 shadow-sm">
        <TouchableOpacity
          className="p-2 mr-2 bg-slate-800 rounded-full"
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={20} color="#3b82f6" />
        </TouchableOpacity>
        <Text className="text-white text-lg font-bold">Interactive Learning</Text>
      </View>

      {error ? (
        <View className="flex-1 justify-center items-center p-6 bg-slate-900">
          <View className="bg-red-500/10 p-6 rounded-full mb-6">
          <FontAwesome6 name="exclamation" size={48} color="#ef4444" />
          </View>
          <Text className="text-white text-xl font-bold">Content failed to load</Text>
          <Text className="text-slate-400 text-center mt-3 text-base">Check your internet connection and try again.</Text>
          <TouchableOpacity
            className="mt-8 bg-blue-600 px-8 py-4 rounded-xl shadow-lg shadow-blue-500/30"
            onPress={() => { setError(false); setLoading(true); webViewRef.current?.reload(); }}
          >
            <Text className="text-white font-bold text-lg">Retry Connection</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-1">
          {loading && (
            <View className="absolute inset-0 z-20 justify-center items-center bg-slate-900">
              <ActivityIndicator size="large" color="#3b82f6" />
            </View>
          )}
          <WebView
            ref={webViewRef}
            source={{ html: htmlContent }}
            originWhitelist={['*']}
            style={styles.webview}
            onLoadEnd={injectCourseData}
            onError={() => setError(true)}
            onMessage={onMessage}
            javaScriptEnabled={true}
            bounces={false}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  webview: {
    flex: 1,
    backgroundColor: '#0f172a', /* slate-900 */
  }
});
