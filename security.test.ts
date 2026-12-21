import {describe, expect, it, vi, beforeEach} from 'vitest';
import axios from 'axios';
import {Evga} from './src/Crawler/Evga';
import {Logger, LogLevel} from './src/Logger';
import {TwitterNotification} from './src/Notification/TwitterNotification';
const {tweet, construct} = vi.hoisted(() => ({tweet: vi.fn(), construct: vi.fn()}));
vi.mock('twitter-api-v2', () => ({TwitterApi: class {v2 = {tweet}; constructor(config: unknown) {construct(config);}}}));
vi.mock('axios', () => ({default: {get: vi.fn()}}));
describe('isolated security migration regression checks', () => {
  const logger = new Logger(LogLevel.Emergency);
  beforeEach(() => vi.clearAllMocks());
  it('parses stock HTML using the inert DOM parser', async () => {
    vi.mocked(axios.get).mockResolvedValue({data:'<div class="list-item"><a href="/product">GPU</a><div class="pl-list-pname">GPU</div><div class="btnBigAddCart"></div></div>'});
    expect(await new Evga().acquireStock(logger)).toEqual([{name:'GPU',url:'https://www.evga.com/product',stock:'available'}]);
  });
  it('does not execute scripts in untrusted stock HTML', async () => {
    vi.mocked(axios.get).mockResolvedValue({data:'<div class="list-item"><a href="/product">GPU</a><div class="pl-list-pname">GPU</div></div><script>document.querySelector(".pl-list-pname").textContent="unexpected";</script>'});
    expect(await new Evga().acquireStock(logger)).toEqual([{name:'GPU',url:'https://www.evga.com/product',stock:'Out of Stock'}]);
  });
  it('handles crawler errors without throwing', async () => {
    vi.mocked(axios.get).mockRejectedValue(new Error('offline'));
    expect(await new Evga().acquireStock(logger)).toEqual([]);
  });
  it('passes OAuth configuration and sends notifications using the current API', () => {
    tweet.mockResolvedValue({});
    const notification = new TwitterNotification('a','b','c','d');
    notification.notify('Stock changed',logger);
    expect(construct).toHaveBeenCalledWith({appKey:'a',appSecret:'b',accessToken:'c',accessSecret:'d'});
    expect(tweet).toHaveBeenCalledWith('Stock changed');
  });
  it('catches notification errors', async () => {
    const error = vi.spyOn(logger,'error');
    tweet.mockRejectedValue(new Error('offline'));
    new TwitterNotification('a','b','c','d').notify('Stock changed',logger);
    await Promise.resolve();
    expect(error).toHaveBeenCalledWith('Failed to notify: offline');
    error.mockRestore();
  });
});
