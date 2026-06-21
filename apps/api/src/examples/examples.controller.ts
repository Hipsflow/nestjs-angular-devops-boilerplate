import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';
import { Example } from './example.entity';
import { ExamplesService } from './examples.service';

@ApiTags('examples')
@Controller('api/examples')
export class ExamplesController {
  constructor(private readonly examples: ExamplesService) {}

  @Get()
  @ApiOkResponse({ type: Example, isArray: true })
  findAll(): Promise<Example[]> {
    return this.examples.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Example> {
    return this.examples.findOne(id);
  }

  @Post()
  @ApiCreatedResponse({ type: Example })
  create(@Body() input: CreateExampleDto): Promise<Example> {
    return this.examples.create(input);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateExampleDto,
  ): Promise<Example> {
    return this.examples.update(id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.examples.remove(id);
  }
}
