import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, Role } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private model: Model<UserDocument>) {}

  async findByEmail(email: string) {
    return this.model.findOne({ email });
  }

  async createUser(email: string, password: string, role: Role, organization?: string) {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = new this.model({ email, passwordHash, role, organization });
    return user.save();
  }

  async verifyPassword(user: UserDocument, password: string) {
    return bcrypt.compare(password, user.passwordHash);
  }

  async getById(id: string) {
    return this.model.findById(id);
  }
}
