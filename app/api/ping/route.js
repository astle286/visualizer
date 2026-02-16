import tcp from "tcp-ping";
import { promisify } from "util";

const probe = promisify(tcp.probe);
const hosts = ["google.com", "cloudflare.com", "github.com"];

export async function GET() {
  const results = {};

  for (const host of hosts) {
    try {
      // We check port 443 (HTTPS) which is always open on these sites
      const isAlive = await probe(host, 443); 
      
      // To get actual latency (ms), we can use tcp.ping
      const pingData = await new Promise((resolve) => {
        tcp.ping({ address: host, port: 443, attempts: 1 }, (err, data) => {
          resolve(data.avg);
        });
      });

      results[host] = pingData ? Math.round(pingData) : null;
    } catch (err) {
      results[host] = null;
    }
  }

  return new Response(JSON.stringify(results), {
    headers: { "Content-Type": "application/json" },
  });
}

