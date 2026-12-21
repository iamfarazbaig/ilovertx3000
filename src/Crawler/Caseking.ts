import {CrawlerInterface} from './CrawlerInterface';
import { JSDOM } from 'jsdom';
import {Product} from '../Model/Product';
import {Logger} from '../Logger';
import axios from 'axios';

export class Caseking implements CrawlerInterface {
  private readonly urls = [
    'https://www.caseking.de/pc-komponenten/grafikkarten/nvidia/geforce-rtx-3080',
    'https://www.caseking.de/pc-komponenten/grafikkarten/nvidia/geforce-rtx-3090'
  ];

  getRetailerName(): string {
    return 'Caseking';
  }

  async acquireStock(logger: Logger) {
    const products: Product[] = [];
    for await (const url of this.urls) {
      try {
        const response = await axios.get(url);
        const document = new JSDOM(response.data).window.document;
        document.querySelectorAll('.ck_listing .artbox').forEach(element => {
          const name  = `${Array.from(element.querySelectorAll('.ProductSubTitle'), n => n.textContent ?? '').join('').trim()} ${Array.from(element.querySelectorAll('.ProductTitle'), n => n.textContent ?? '').join('').trim()}`.trim();
          const url   = element.querySelector('a.hover_bg')?.getAttribute('href');
          const stock = Array.from(element.querySelectorAll('.frontend_plugins_index_delivery_informations'), n => n.textContent ?? '').join('').trim();
          if (!url || name === '' || stock === 'individuell') {
            return;
          }
          products.push({
            name,
            url,
            stock
          });
          logger.debug(`Acquired stock from ${this.getRetailerName()}`, products[products.length - 1]);
        });
      } catch (e) {
        logger.error(e instanceof Error ? e.message : String(e), {url});
      }
    }
    return products;
  }
}
