import {CrawlerInterface} from './CrawlerInterface';
import { JSDOM } from 'jsdom';
import axios from 'axios';
import {Product} from '../Model/Product';
import {Logger} from '../Logger';

export class AlternateDe implements CrawlerInterface {
  private readonly urls = [
    'https://www.alternate.de/Grafikkarten/RTX-3080'
  ];

  getRetailerName(): string {
    return 'alternate.de';
  }

  async acquireStock(logger: Logger) {
    const products: Product[] = [];
    for await (const url of this.urls) {
      try {
        const response = await axios.get(url);
        const document = new JSDOM(response.data).window.document;
        document.querySelectorAll('.listingContainer .listRow').forEach(element => {
          const name = Array.from(element.querySelectorAll('.description .name'), n => n.textContent ?? '').join('').trim();
          const stock = Array.from(element.querySelectorAll('.stockStatus'), n => n.textContent ?? '').join('').trim();
          const url = element.querySelector('a')?.getAttribute('href');
          if (!url || name === '') {
            return;
          }
          products.push({
            name,
            stock,
            url: `https://www.alternate.de${url}`
          });
          logger.debug(`Acquired stock from ${this.getRetailerName()}`, products[products.length - 1]);
        });
      } catch (e) {
        logger.error(e instanceof Error ? e.message : String(e), { url });
      }
    }
    return products;
  }
}
