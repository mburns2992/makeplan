import tlds from "tlds";

/**
 * Interface representing the cleaned components of a URL.
 * @interface IURLComponents
 * @property {string} protocol - The URL protocol (e.g., 'http', 'https'), empty if protocol is not present
 * @property {string} subdomain - The subdomain part of the URL (e.g., 'blog' in 'blog.example.com')
 * @property {string} rootDomain - The root domain name (e.g., 'example' in 'blog.example.com')
 * @property {string} tld - The top-level domain (e.g., 'com', 'org')
 * @property {string} pathname - The URL path excluding search params and hash, empty if pathname is '/'
 * @property {URL} full - The original URL object with all native URL properties
 */
export interface IURLComponents {
  protocol: string;
  subdomain: string;
  rootDomain: string;
  tld: string;
  pathname: string;
  full: URL;
}

/**
 * Extracts components from a URL object or string.
 *
 * @param {URL | string} url - The URL object or string to extract components from
 * @returns {IURLComponents | undefined} URL components or undefined if invalid
 *
 * @example
 * // With URL object
 * const url = new URL('https://blog.example.com/posts');
 * extractURLComponents(url);
 *
 * // With string
 * extractURLComponents('blog.example.com/posts');
 *
 * // Example output:
 * // {
 * //   protocol: 'https',      // empty string if protocol is not present
 * //   subdomain: 'blog',
 * //   rootDomain: 'example',
 * //   tld: 'com',
 * //   path: 'posts',
 * //   full: URL {}           // The parsed URL object
 * // }
 */

export function extractURLComponents(url: URL | string): IURLComponents | undefined {
  if (!url) return undefined;

  let cleanedUrl: URL;
  let wasProtocolAdded = false;

  try {
    if (typeof url === "string") {
      if (url.trim() === "") return undefined;

      const urlLower = url.toLowerCase();

      switch (true) {
        // Handle mailto: protocol
        case urlLower.startsWith("mailto:"): {
          cleanedUrl = new URL(url);
          break;
        }

        // Handle all other cases (default)
        default: {
          // URL with protocol (e.g. https://, http://, ftp://)
          const hasProtocol = /^[a-zA-Z]+:\/\//.test(url);

          if (hasProtocol) {
            cleanedUrl = new URL(url);
            break;
          }

          // URL without protocol but valid domain
          const isValidDomain = extractTLD(url) || url.includes("localhost");

          if (isValidDomain) {
            wasProtocolAdded = true;
            cleanedUrl = new URL(`http://${url}`);
            break;
          }

          return undefined;
        }
      }
    } else {
      cleanedUrl = url;
    }

    const protocol = cleanedUrl.protocol.slice(0, -1);
    const hostnameParts = cleanedUrl.hostname.split(".");

    let subdomain = "";
    let rootDomain = "";
    let tld = "";

    if (hostnameParts.length === 1) {
      rootDomain = hostnameParts[0]; // For cases like 'localhost'
    } else if (hostnameParts.length >= 2) {
      tld = hostnameParts[hostnameParts.length - 1];
      rootDomain = hostnameParts[hostnameParts.length - 2];

      if (hostnameParts.length > 2) {
        subdomain = hostnameParts.slice(0, -2).join(".");
      }
    }

    return {
      protocol: wasProtocolAdded ? "" : protocol,
      subdomain,
      rootDomain,
      tld,
      pathname: cleanedUrl.pathname === "/" ? "" : cleanedUrl.pathname,
      full: cleanedUrl,
    };
  } catch (error) {
    console.error(`Error extracting URL components: http://${url} ${url?.toString() || url}`, error);
    return undefined;
  }
}

/**
 * Extracts and validates the TLD (Top Level Domain) from a URL string.
 *
 * @param {string} urlString - The string to extract TLD from
 * @returns {string} The valid TLD if found, empty string otherwise
 *
 * @description
 * The function performs the following steps:
 * 1. Basic validation (rejects empty strings, strings starting/ending with dots)
 * 2. URL component cleaning:
 *    - Removes protocol (if present)
 *    - Removes auth credentials (if present)
 *    - Removes path component (everything after '/')
 *    - Removes query parameters (everything after '?')
 *    - Removes hash fragments (everything after '#')
 *    - Removes port numbers (everything after ':')
 * 3. Validates the TLD against a list of known TLDs
 *
 * @example
 * // Valid cases (returns the TLD)
 * extractTLD('example.com')                    // returns 'com'
 * extractTLD('sub.example.com')                // returns 'com'
 * extractTLD('example.com/path')               // returns 'com'
 * extractTLD('example.com:8080')               // returns 'com'
 * extractTLD('example.com?query=1')            // returns 'com'
 * extractTLD('example.com#hash')               // returns 'com'
 *
 * // Invalid cases (returns empty string)
 * extractTLD('')                               // returns ''
 * extractTLD('.example.com')                   // returns ''
 * extractTLD('example.com.')                   // returns ''
 * extractTLD('example.invalid')                // returns ''
 * extractTLD('localhost')                      // returns ''
 */

function extractTLD(urlString: string): string {
  if (!urlString || urlString.startsWith(".") || urlString.endsWith(".")) {
    return "";
  }

  let hostname = urlString;

  // Remove protocol if present
  if (hostname.includes("://")) {
    hostname = hostname.split("://")[1];
  }

  // Remove auth credentials if present
  const atIndex = hostname.indexOf("@");
  if (atIndex !== -1) {
    hostname = hostname.substring(atIndex + 1);
  }

  // Remove path, query, and hash if present
  const pathIndex = hostname.indexOf("/");
  if (pathIndex !== -1) {
    hostname = hostname.substring(0, pathIndex);
  }

  const queryIndex = hostname.indexOf("?");
  if (queryIndex !== -1) {
    hostname = hostname.substring(0, queryIndex);
  }

  const hashIndex = hostname.indexOf("#");
  if (hashIndex !== -1) {
    hostname = hostname.substring(0, hashIndex);
  }

  // Remove port if present
  const portIndex = hostname.indexOf(":");
  if (portIndex !== -1) {
    hostname = hostname.substring(0, portIndex);
  }

  const hostnameParts = hostname.split(".");
  if (hostnameParts.length >= 2) {
    const potentialTLD = hostnameParts[hostnameParts.length - 1].toLowerCase();
    return tlds.includes(potentialTLD) ? potentialTLD : "";
  }
  return "";
}

/**
 * Checks if a string is a valid URL.
 *
 * @description
 * if protocol is not present in URL string then it checks for valid TLD
 *
 * @param {string} urlString - The string to validate as URL
 * @returns {URL | undefined} URL object if valid, undefined if invalid
 *
 * @example
 * // Valid URLs
 * isUrlValid('https://example.com')     // returns true
 * isUrlValid('http://example.com')      // returns true
 * isUrlValid('sub.example.com') // returns true
 *
 * // Invalid URLs
 * isUrlValid('not-a-url')              // returns false
 * isUrlValid('example.invalid')        // returns false (invalid TLD because it's not in tlds list)
 *
 */

export function isUrlValid(urlString: string): boolean {
  // Basic input validation
  if (!urlString || urlString.trim() === "") return false;

  // mailto URLs
  if (urlString.toLowerCase().startsWith("mailto:")) {
    return true;
  }

  // regular email addresses
  if (
    urlString.includes("@") &&
    !urlString.includes("://") && // Not a regular URL protocol
    !urlString.split("@")[0].includes("/") && // @ is not in the path
    !urlString.split("@")[0].includes("?") && // @ is not in query
    !urlString.split("@")[0].includes("#")
  ) {
    // email addresses
    const emailParts = urlString.split("@");
    if (emailParts.length === 2 && emailParts[0].length > 0) {
      return extractTLD(emailParts[1]) !== "";
    }
  }

  // localhost
  if (urlString.startsWith("localhost")) {
    try {
      new URL(`http://${urlString}`);
      return true;
    } catch {
      return false;
    }
  }

  // Check for valid protocol format if protocol is present
  if (urlString.includes("://")) {
    try {
      const url = new URL(urlString);
      return !!url.hostname && url.hostname !== ".com";
    } catch {
      return false;
    }
  }

  if (extractTLD(urlString)) return true;

  return false;
}
