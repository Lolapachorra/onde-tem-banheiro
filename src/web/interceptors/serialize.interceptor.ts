import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class SerializeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        return this.serialize(data);
      }),
    );
  }

  private serialize(data: any): any {
    if (!data) return data;

    if (Array.isArray(data)) {
      return data.map((item) => this.serialize(item));
    }

    if (data.toJson) {
      return data.toJson();
    }

    return data;
  }
}
