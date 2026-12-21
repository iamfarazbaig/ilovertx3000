import {NotificationInterface} from './NotificationInterface';
import {Logger} from '../Logger';
import {TwitterApi} from 'twitter-api-v2';

export class TwitterNotification implements NotificationInterface {
  private readonly client: TwitterApi;

  constructor(consumerKey: string, consumerSecret: string, accessTokenKey: string, accessTokenSecret: string) {
    this.client = new TwitterApi({
      appKey: consumerKey,
      appSecret: consumerSecret,
      accessToken: accessTokenKey,
      accessSecret: accessTokenSecret
    });
  }

  notify(message: string, logger: Logger) {
    logger.debug('Notifying via twitter', {message});
    void this.client.v2.tweet(message).catch((err: unknown) => {
      logger.error(`Failed to notify: ${err instanceof Error ? err.message : String(err)}`);
    });
  }
}
