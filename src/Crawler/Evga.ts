import {CrawlerInterface} from './CrawlerInterface';
import { JSDOM } from 'jsdom';
import {Product} from '../Model/Product';
import {Logger} from '../Logger';
import axios from 'axios';

export class Evga implements CrawlerInterface {
  private readonly url = 'https://www.evga.com/products/productlist.aspx?type=0&family=GeForce+30+Series+Family&chipset=RTX+3080';

  getRetailerName(): string {
    return 'EVGA Shop';
  }

  async acquireStock(logger: Logger) {
    const products: Product[] = [];
    try {
      const response = await axios.get(this.url);
      const document = new JSDOM(response.data).window.document;
      document.querySelectorAll('.list-item').forEach(element => {
        const name = Array.from(element.querySelectorAll('.pl-list-pname'), n => n.textContent ?? '').join('').trim();
        const url  = element.querySelector('a')?.getAttribute('href');
        const stock = element.querySelectorAll('.btnBigAddCart').length ? 'available' : 'Out of Stock';
        if (name === '' || !url) {
          return;
        }
        products.push({
          name,
          url: `https://www.evga.com${url}`,
          stock
        });
        logger.debug(`Acquired stock from ${this.getRetailerName()}`, products[products.length - 1]);
      });
    } catch (e) {
      logger.error(e instanceof Error ? e.message : String(e), { url: this.url });
    }
    return products;
  }
}
