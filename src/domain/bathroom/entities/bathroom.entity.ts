import { ILocation } from 'src/domain/helpers/interfaces/location.interface';
import { BathroomGenderEnum } from '../enums/gender.enum';

type BathroomProps = {
  id: number;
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
  source: 'osm' | 'user-contributed';
  sourceId?: number;
  verifiedAt?: Date;
  contributedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

export class Bathroom {
  private _id: number;
  private _location: ILocation;
  private _name?: string;
  private _address?: string;
  private _isPublic?: boolean;
  private _isAccessible?: boolean;
  private _hasBabyChanging?: boolean;
  private _requiresPayment?: boolean;
  private _requiresKey?: boolean;
  private _openingHours?: string;
  private _gender?: BathroomGenderEnum;
  private _level?: string;
  private _hasHandwashing?: boolean;
  private _hasPaperSupplied?: boolean;
  private _hasSoap?: boolean;
  private _operator?: string;
  private _source: 'osm' | 'user-contributed';
  private _sourceId?: number;
  private _verifiedAt?: Date;
  private _contributedBy?: string;
  private _createdAt?: Date;
  private _updatedAt?: Date;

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

  public static restore(props: BathroomProps): Bathroom {
    return new Bathroom(props);
  }

  public get id() {
    return this._id;
  }

  public get location() {
    return this._location;
  }

  public get name() {
    return this._name;
  }

  public get address() {
    return this._address;
  }

  public get isPublic() {
    return this._isPublic;
  }

  public get isAccessible() {
    return this._isAccessible;
  }

  public get hasBabyChanging() {
    return this._hasBabyChanging;
  }

  public get requiresPayment() {
    return this._requiresPayment;
  }

  public get requiresKey() {
    return this._requiresKey;
  }

  public get openingHours() {
    return this._openingHours;
  }

  public get gender() {
    return this._gender;
  }

  public get level() {
    return this._level;
  }

  public get hasHandwashing() {
    return this._hasHandwashing;
  }

  public get hasPaperSupplied() {
    return this._hasPaperSupplied;
  }

  public get hasSoap() {
    return this._hasSoap;
  }

  public get operator() {
    return this._operator;
  }

  public get source() {
    return this._source;
  }

  public get sourceId() {
    return this._sourceId;
  }

  public get verifiedAt() {
    return this._verifiedAt;
  }

  public get contributedBy() {
    return this._contributedBy;
  }

  public get createdAt() {
    return this._createdAt;
  }

  public get updatedAt() {
    return this._updatedAt;
  }

  public toJson(): BathroomProps {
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
