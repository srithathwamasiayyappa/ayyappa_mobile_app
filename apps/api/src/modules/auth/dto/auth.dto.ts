import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CheckPhoneDto {
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  phoneNumber!: string;

  @IsOptional()
  @IsIn(['LOGIN', 'REGISTER', 'login', 'register'])
  intent?: 'LOGIN' | 'REGISTER';

  @IsOptional()
  @IsIn(['CUSTOMER', 'DHARMA_KARTHA', 'DEVOTEE'])
  role?: 'CUSTOMER' | 'DHARMA_KARTHA';

  @IsOptional()
  @IsString()
  @MaxLength(120)
  fullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  templeName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  templeTrustName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  templeCity?: string;
}

export class SendOtpDto {
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  phoneNumber!: string;

  @IsOptional()
  @IsIn(['login', 'register', 'delete_account'])
  type?: 'login' | 'register' | 'delete_account';
}

export class RegisterOtpDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  fullName!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(20)
  phoneNumber!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(6)
  otp!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  preferredLang?: string;

  @IsOptional()
  @IsIn(['CUSTOMER', 'DHARMA_KARTHA'])
  role?: 'CUSTOMER' | 'DHARMA_KARTHA';

  @IsOptional()
  @IsString()
  @MaxLength(150)
  templeName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  templeTrustName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  templeCity?: string;
}

export class LoginOtpDto {
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  phoneNumber!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(6)
  otp!: string;

  @IsOptional()
  @IsIn(['CUSTOMER', 'DHARMA_KARTHA'])
  role?: 'CUSTOMER' | 'DHARMA_KARTHA';
}

export class RefreshTokenDto {
  @IsString()
  @MinLength(10)
  refreshToken!: string;
}

export class SwitchRoleDto {
  @IsIn(['CUSTOMER', 'DEVOTEE', 'DHARMA_KARTHA'])
  role!: 'CUSTOMER' | 'DEVOTEE' | 'DHARMA_KARTHA';
}

export class DeleteAccountDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  otp?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  fullName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  gender?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  rashi?: string;

  @IsOptional()
  @IsInt()
  rashiId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  nakshatram?: string;

  @IsOptional()
  @IsInt()
  nakshatraId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  state?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  district?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  pincode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  preferredLang?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  favoriteDeity?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  profileImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  avatarUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string;

  @IsOptional()
  @IsBoolean()
  devotionalUpdatesEnabled?: boolean;
}
