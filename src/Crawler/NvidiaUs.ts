import {CrawlerInterface} from './CrawlerInterface';
import { JSDOM } from 'jsdom';
import {Product} from '../Model/Product';
import {Logger} from '../Logger';
import axios from 'axios';

export class NvidiaUs implements CrawlerInterface {
  private products: Product[] = [
    {
      name: 'nVidia GeForce RTX 3080 FE',
      url: 'https://www.nvidia.com/en-us/geforce/graphics-cards/30-series/rtx-3080/'
    },
  ];

  getRetailerName(): string {
    return 'nVidia Shop US';
  }

  async acquireStock(logger: Logger) {
    const products: Product[] = [];
    for await (const product of this.products) {
      try {
        const response = await axios.get(product.url);
        if (response.status !== 200) {
          continue;
        }
        const document = new JSDOM(response.data).window.document;
        product.retailer = this.getRetailerName();
        product.stock    = (document.querySelector('.oos-btn')?.textContent ?? '').trim();
        logger.debug(`Acquired stock from ${this.getRetailerName()}`, product);
        products.push(product);
      } catch (e) {
        logger.error(e instanceof Error ? e.message : String(e), { url: product.url });
      }
    }
    return products;
  }
}
