import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { Contact } from './entities/contact.entity';

@Injectable()
export class ContactsService {
  constructor(
    @InjectRepository(Contact)
    private readonly contacts: Repository<Contact>,
  ) {}

  create(dto: CreateContactDto) {
    return this.contacts.save(
      this.contacts.create({
        tenantId: dto.tenantId,
        sourceId: dto.sourceId,
        externalId: dto.externalId,
        email: dto.email ?? null,
        phone: dto.phone ?? null,
        metadata: dto.metadata ?? {},
      }),
    );
  }

  findAll(tenantId: string, sourceId?: string) {
    return this.contacts.find({
      where: {
        tenantId,
        ...(sourceId ? { sourceId } : {}),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const contact = await this.contacts.findOne({ where: { id } });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    return contact;
  }

  async update(id: string, dto: UpdateContactDto) {
    const contact = await this.findOne(id);

    return this.contacts.save({
      ...contact,
      externalId: dto.externalId ?? contact.externalId,
      email: dto.email ?? contact.email,
      phone: dto.phone ?? contact.phone,
      metadata: dto.metadata ?? contact.metadata,
    });
  }

  async remove(id: string) {
    const contact = await this.findOne(id);
    await this.contacts.softRemove(contact);

    return { id, deleted: true };
  }
}
