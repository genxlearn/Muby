const { withEntitlementsPlist } = require('expo/config-plugins');

// Register before expo-notifications so this mod runs after its iOS mod.
// Muby schedules reminders on-device only.
// Revisit this if we add a server that sends remote notifications via APNs.
module.exports = function withLocalNotifications(config) {
  return withEntitlementsPlist(config, cfg => {
    delete cfg.modResults['aps-environment'];
    return cfg;
  });
};
