/** UI copy for the "common" namespace. `en` must carry every key `vi` has. */
const vi = {
  contact: {
    onSocial: (site: string, network: string) => `${site} trên ${network}`,
    supportSubject: (site: string) => `Hỗ trợ ${site}`,
    supportEmail: (email: string) => `Email hỗ trợ: ${email}`,
    supportCall: (phone: string) => `Gọi hỗ trợ: ${phone}`,
  },
};

const en: typeof vi = {
  contact: {
    onSocial: (site, network) => `${site} on ${network}`,
    supportSubject: (site) => `${site} support`,
    supportEmail: (email) => `Support email: ${email}`,
    supportCall: (phone) => `Call support: ${phone}`,
  },
};

const messages = { vi, en };
export default messages;
