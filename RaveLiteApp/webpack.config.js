/**
 * The web build: the same app, rendered by react-native-web, for iPhones
 * and computers. `yarn web:build` writes it to web-build/, and
 * `scripts/deploy-web.sh` publishes that folder.
 *
 * Files ending in .web.ts or .web.tsx replace their neighbours in this
 * build only. Metro (the Android build) and Jest never read them.
 */
const fs = require('fs');
const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');

const root = __dirname;

// The version the web build reports, read from the Android build so the
// two never disagree.
const gradle = fs.readFileSync(
  path.join(root, 'android/app/build.gradle'),
  'utf8',
);
const versionName = (gradle.match(/versionName\s+"([^"]+)"/) || [])[1] || '';
const versionCode = Number((gradle.match(/versionCode\s+(\d+)/) || [])[1] || 0);

// React Native libraries ship source that browsers cannot run as is
// (JSX, Flow, untransformed ESM), so Babel compiles them too.
const compiled = [
  'src',
  'App.tsx',
  'app.json',
  'index.web.js',
  'node_modules/react-native-gesture-handler',
  'node_modules/react-native-safe-area-context',
  'node_modules/react-native-svg',
  'node_modules/lucide-react-native',
  'node_modules/@react-native-async-storage/async-storage',
  'node_modules/@react-native/assets-registry',
].map(p => path.join(root, p));

module.exports = (_env, argv) => {
  const production = argv.mode !== 'development';
  return {
    mode: production ? 'production' : 'development',
    devtool: production ? false : 'cheap-module-source-map',
    entry: path.join(root, 'index.web.js'),
    output: {
      path: path.join(root, 'web-build'),
      filename: production ? 'app.[contenthash:8].js' : 'app.js',
      publicPath: '/',
      clean: true,
    },
    resolve: {
      extensions: [
        '.web.tsx',
        '.web.ts',
        '.web.js',
        '.tsx',
        '.ts',
        '.js',
        '.json',
      ],
      alias: {
        'react-native$': 'react-native-web',
        // Notifications, the foreground service and their settings exist
        // only on Android. The web build gets a stand-in that does nothing.
        '@notifee/react-native': path.join(root, 'src/web/notifee.ts'),
      },
    },
    module: {
      parser: {
        javascript: {
          // lucide-react-native's ESM build re-exports a name it never
          // defines (LucideProvider). The app does not use it, and Metro
          // lets it through, so here it is a warning too.
          reexportExportsPresence: 'warn',
        },
      },
      rules: [
        {
          test: /\.[jt]sx?$/,
          include: compiled,
          use: {
            loader: 'babel-loader',
            options: {
              babelrc: false,
              configFile: false,
              cacheDirectory: true,
              presets: ['module:@react-native/babel-preset'],
            },
          },
        },
        {
          test: /\.(png|jpe?g|gif|wav|mp3|ttf|otf)$/,
          type: 'asset/resource',
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: path.join(root, 'web/index.html'),
      }),
      new CopyPlugin({
        patterns: [
          {from: path.join(root, 'web/public'), to: '.'},
          {
            from: path.join(root, 'android/app/src/main/res/raw/*.wav'),
            to: 'sounds/[name][ext]',
          },
        ],
      }),
      // react-native-web's BackHandler only logs an error. The app's own
      // version maps the Escape key to Back.
      new webpack.NormalModuleReplacementPlugin(
        /react-native-web[\\/]dist[\\/](cjs[\\/])?exports[\\/]BackHandler/,
        path.join(root, 'src/web/BackHandler.js'),
      ),
      // Gesture handler looks for Reanimated, which the app does not use.
      new webpack.IgnorePlugin({resourceRegExp: /^react-native-reanimated$/}),
      new webpack.DefinePlugin({
        __DEV__: JSON.stringify(!production),
        'process.env.NODE_ENV': JSON.stringify(
          production ? 'production' : 'development',
        ),
        'process.env.RAVELITE_VERSION': JSON.stringify(versionName),
        'process.env.RAVELITE_BUILD': JSON.stringify(versionCode),
      }),
    ],
    performance: {hints: false},
    devServer: {
      static: path.join(root, 'web-build'),
      historyApiFallback: true,
      port: 8099,
    },
  };
};
