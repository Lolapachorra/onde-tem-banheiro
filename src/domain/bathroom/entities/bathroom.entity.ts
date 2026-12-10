import { randomUUID } from 'node:crypto';
import type { ILocation } from '../../shared/interfaces/location';
import type { Serializable } from '../../shared/interfaces/serializable';
import type { BathroomSource } from '../enums/bathroom-source.enum';
import type { BathroomGenderEnum } from '../enums/gender.enum';

export type BathroomProps = {
  id: string;
  location: ILocation;
  name?: string;
  address?: string;
  isPublic?: boolean;
  isAccessible?: boolean;
  hasBabyChanging?: boolean;
  requiresPayment?: boolean;
  requiresKey?: boolean;
  openingHours?: string;
  gender?: BathroomGenderEnum;
  level?: string;
  hasHandwashing?: boolean;
  hasPaperSupplied?: boolean;
  hasSoap?: boolean;
  operator?: string;
  source: BathroomSource;
  sourceId?: string;
  verifiedAt?: Date;
  contributedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

type CreateProps = Omit<BathroomProps, 'id' | 'createdAt' | 'updatedAt'>;

export class Bathroom implements Serializable {
  private readonly _id: string;
  private readonly _location: ILocation;
  private readonly _name?: string;
  private readonly _address?: string;
  private readonly _isPublic?: boolean;
  private readonly _isAccessible?: boolean;
  private readonly _hasBabyChanging?: boolean;
  private readonly _requiresPayment?: boolean;
  private readonly _requiresKey?: boolean;
  private readonly _openingHours?: string;
  private readonly _gender?: BathroomGenderEnum;
  private readonly _level?: string;
  private readonly _hasHandwashing?: boolean;
  private readonly _hasPaperSupplied?: boolean;
  private readonly _hasSoap?: boolean;
  private readonly _operator?: string;
  private readonly _source: BathroomSource;
  private readonly _sourceId?: string;
  private readonly _verifiedAt?: Date;
  private readonly _contributedBy?: string;
  private readonly _createdAt?: Date;
  private readonly _updatedAt?: Date;

  private constructor(props: BathroomProps) {
    this._id = props.id;
    this._location = props.location;
    this._name = props.name;
    this._address = props.address;
    this._isPublic = props.isPublic;
    this._isAccessible = props.isAccessible;
    this._hasBabyChanging = props.hasBabyChanging;
    this._requiresPayment = props.requiresPayment;
    this._requiresKey = props.requiresKey;
    this._openingHours = props.openingHours;
    this._gender = props.gender;
    this._level = props.level;
    this._hasHandwashing = props.hasHandwashing;
    this._hasPaperSupplied = props.hasPaperSupplied;
    this._hasSoap = props.hasSoap;
    this._operator = props.operator;
    this._source = props.source;
    this._sourceId = props.sourceId;
    this._verifiedAt = props.verifiedAt;
    this._contributedBy = props.contributedBy;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  public static create(props: CreateProps): Bathroom {
    return new Bathroom({ ...props, id: randomUUID() });
  }

  public static restore(props: BathroomProps): Bathroom {
    return new Bathroom(props);
  }

  get id() {
    return this._id;
  }
  get location() {
    return this._location;
  }
  get name() {
    return this._name;
  }
  get address() {
    return this._address;
  }
  get isPublic() {
    return this._isPublic;
  }
  get isAccessible() {
    return this._isAccessible;
  }
  get hasBabyChanging() {
    return this._hasBabyChanging;
  }
  get requiresPayment() {
    return this._requiresPayment;
  }
  get requiresKey() {
    return this._requiresKey;
  }
  get openingHours() {
    return this._openingHours;
  }
  get gender() {
    return this._gender;
  }
  get level() {
    return this._level;
  }
  get hasHandwashing() {
    return this._hasHandwashing;
  }
  get hasPaperSupplied() {
    return this._hasPaperSupplied;
  }
  get hasSoap() {
    return this._hasSoap;
  }
  get operator() {
    return this._operator;
  }
  get source() {
    return this._source;
  }
  get sourceId() {
    return this._sourceId;
  }
  get verifiedAt() {
    return this._verifiedAt;
  }
  get contributedBy() {
    return this._contributedBy;
  }
  get createdAt() {
    return this._createdAt;
  }
  get updatedAt() {
    return this._updatedAt;
  }

  toJSON() {
    return {
      id: this._id,
      location: this._location,
      name: this._name,
      address: this._address,
      isPublic: this._isPublic,
      isAccessible: this._isAccessible,
      hasBabyChanging: this._hasBabyChanging,
      requiresPayment: this._requiresPayment,
      requiresKey: this._requiresKey,
      openingHours: this._openingHours,
      gender: this._gender,
      level: this._level,
      hasHandwashing: this._hasHandwashing,
      hasPaperSupplied: this._hasPaperSupplied,
      hasSoap: this._hasSoap,
      operator: this._operator,
      source: this._source,
      sourceId: this._sourceId,
      verifiedAt: this._verifiedAt,
      contributedBy: this._contributedBy,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}
