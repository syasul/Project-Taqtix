import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class HermesReadOnlyGuard implements CanActivate {
    private readonly configService;
    constructor(configService: ConfigService);
    private extractProvidedKey;
    private isKeyMatch;
    canActivate(context: ExecutionContext): boolean;
}
