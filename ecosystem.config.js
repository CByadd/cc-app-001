module.exports = {
  apps: [
    {
      name: "vijos-creations",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      instances: "max", // Spawns an instance for each CPU core
      exec_mode: "cluster", // Enables clustered load balancing
      watch: false,
      max_memory_restart: "1G",
      env_production: {
        NODE_ENV: "production",
        PORT: 3000
      }
    }
  ]
};
