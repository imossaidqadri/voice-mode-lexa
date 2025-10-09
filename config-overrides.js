const { override, overrideDevServer } = require('customize-cra');

const devServerConfig = () => (config) => {
  const { onBeforeSetupMiddleware, onAfterSetupMiddleware, ...rest } = config;

  return {
    ...rest,
    setupMiddlewares: (middlewares, devServer) => {
      if (onBeforeSetupMiddleware) {
        onBeforeSetupMiddleware(devServer);
      }

      if (onAfterSetupMiddleware) {
        onAfterSetupMiddleware(devServer);
      }

      return middlewares;
    }
  };
};

module.exports = {
  webpack: override(),
  devServer: overrideDevServer(devServerConfig())
};
