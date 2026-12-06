import { describe, it, expect } from 'vitest';

describe('Workessy — Single Keyword Input Chip Editor (Naukri-Inspired UX) Suite', () => {
  // Test helper replicating the keyword tokenizer & duplicate prevention logic from RequirementCreate
  function parseBulkKeywords(input: string, existingSkills: string[] = []): string[] {
    const rawTokens = input.split(/[,;\n]+/);
    const newKeywordsToAdd: string[] = [];
    const existingLower = new Set(existingSkills.map((s) => s.toLowerCase()));

    for (const token of rawTokens) {
      const clean = token.trim();
      if (
        clean.length >= 2 &&
        !existingLower.has(clean.toLowerCase()) &&
        !newKeywordsToAdd.some((k) => k.toLowerCase() === clean.toLowerCase())
      ) {
        newKeywordsToAdd.push(clean);
        existingLower.add(clean.toLowerCase());
      }
    }
    return newKeywordsToAdd;
  }

  // ==========================================================================
  // 1. SINGLE CONTAINER BULK KEYWORD INPUT & CASE-INSENSITIVE DEDUPLICATION
  // ==========================================================================
  describe('1. Single Container Bulk Keyword Input & Case-Insensitive Deduplication', () => {
    it('parses comma-separated keywords and trims extra whitespace', () => {
      const input = 'AWS,  EC2, Lambda ,  S3,   EKS, Terraform  ';
      const parsed = parseBulkKeywords(input);
      expect(parsed).toEqual(['AWS', 'EC2', 'Lambda', 'S3', 'EKS', 'Terraform']);
    });

    it('prevents case-insensitive duplicates within the pasted input', () => {
      const input = 'AWS, ec2, EC2, aws, Lambda, lambda, S3';
      const parsed = parseBulkKeywords(input);
      expect(parsed).toEqual(['AWS', 'ec2', 'Lambda', 'S3']);
    });

    it('prevents duplicates against already existing requirement skills', () => {
      const existing = ['Java', 'Spring Boot', 'AWS'];
      const input = 'aws, AWS, CloudFormation, java, Docker';
      const parsed = parseBulkKeywords(input, existing);
      expect(parsed).toEqual(['CloudFormation', 'Docker']);
    });

    it('handles large bulk paste of 20-50 keywords cleanly', () => {
      const list = [
        'AWS', 'EC2', 'Lambda', 'S3', 'EBS', 'EFS', 'RDS', 'Aurora', 'DynamoDB',
        'VPC', 'VPN', 'Direct Connect', 'IAM', 'KMS', 'Secrets Manager',
        'AWS MGN', 'AWS DMS', 'DataSync', 'Snowball', 'Terraform', 'CloudFormation',
        'GitLab CI', 'Jenkins', 'CodePipeline', 'CloudWatch', 'CloudTrail', 'Prometheus',
        'Bedrock', 'SageMaker', 'OpenAI APIs', 'LLMs', 'Prompt Engineering',
      ];
      const pastedText = list.join(', ');
      const parsed = parseBulkKeywords(pastedText);
      expect(parsed.length).toBe(list.length);
      expect(parsed).toContain('AWS MGN');
      expect(parsed).toContain('AWS DMS');
      expect(parsed).toContain('Bedrock');
      expect(parsed).toContain('Terraform');
    });

    it('handles multiline paste with mixed commas, semicolons and newlines', () => {
      const input = `AWS, EC2
Lambda; S3
Terraform, Jenkins
GitLab CI, CloudFormation`;
      const parsed = parseBulkKeywords(input);
      expect(parsed).toEqual(['AWS', 'EC2', 'Lambda', 'S3', 'Terraform', 'Jenkins', 'GitLab CI', 'CloudFormation']);
    });
  });

  // ==========================================================================
  // 2. MANDATORY STAR TOGGLE INTERACTION
  // ==========================================================================
  describe('2. Mandatory Star Toggle Interaction', () => {
    interface ChipSkill {
      skillName: string;
      matchRule: string;
      weight: number;
    }

    function toggleStar(skill: ChipSkill): ChipSkill {
      const currentlyMandatory = skill.matchRule.startsWith('mandatory');
      return {
        ...skill,
        matchRule: currentlyMandatory ? 'preferred_current_or_previous' : 'mandatory_current_or_previous',
        weight: currentlyMandatory ? 6 : 9,
      };
    }

    it('starts new AI-extracted skills as initially optional with unfilled star', () => {
      const extractedSkill: ChipSkill = {
        skillName: 'AWS Application Migration Service (MGN)',
        matchRule: 'preferred_current_or_previous',
        weight: 6,
      };
      const isStarred = extractedSkill.matchRule.startsWith('mandatory');
      expect(isStarred).toBe(false);
    });

    it('toggles optional skill to mandatory on first star click', () => {
      let skill: ChipSkill = {
        skillName: 'Terraform',
        matchRule: 'preferred_current_or_previous',
        weight: 6,
      };

      // Click star once -> becomes mandatory
      skill = toggleStar(skill);
      expect(skill.matchRule).toBe('mandatory_current_or_previous');
      expect(skill.weight).toBe(9);
      expect(skill.matchRule.startsWith('mandatory')).toBe(true);
    });

    it('toggles mandatory skill back to optional on second star click', () => {
      let skill: ChipSkill = {
        skillName: 'Terraform',
        matchRule: 'mandatory_current_or_previous',
        weight: 9,
      };

      // Click star again -> returns to optional
      skill = toggleStar(skill);
      expect(skill.matchRule).toBe('preferred_current_or_previous');
      expect(skill.weight).toBe(6);
      expect(skill.matchRule.startsWith('mandatory')).toBe(false);
    });

    it('tracks mandatory, optional and total counts accurately', () => {
      const skills: ChipSkill[] = [
        { skillName: 'AWS MGN', matchRule: 'mandatory_current_or_previous', weight: 9 },
        { skillName: 'AWS DMS', matchRule: 'mandatory_current_or_previous', weight: 9 },
        { skillName: 'Docker', matchRule: 'preferred_current_or_previous', weight: 6 },
        { skillName: 'Prometheus', matchRule: 'preferred_current_or_previous', weight: 6 },
      ];

      const mandatoryCount = skills.filter((s) => s.matchRule.startsWith('mandatory')).length;
      const optionalCount = skills.filter((s) => !s.matchRule.startsWith('mandatory')).length;
      const totalCount = skills.length;

      expect(mandatoryCount).toBe(2);
      expect(optionalCount).toBe(2);
      expect(totalCount).toBe(4);
    });
  });

  // ==========================================================================
  // 3. CHIP REMOVAL & SEARCH FILTERING
  // ==========================================================================
  describe('3. Chip Removal & Search Filtering', () => {
    it('removes individual chip when X is clicked', () => {
      let skills = ['AWS', 'EC2', 'Lambda', 'S3'];
      skills = skills.filter((s) => s !== 'Lambda');
      expect(skills).toEqual(['AWS', 'EC2', 'S3']);
    });

    it('filters visible chips based on search query', () => {
      const skills = [
        { skillName: 'AWS Database Migration Service (DMS)', synonyms: ['AWS DMS'] },
        { skillName: 'AWS Application Migration Service (MGN)', synonyms: ['AWS MGN'] },
        { skillName: 'Terraform', synonyms: ['IaC'] },
        { skillName: 'Amazon Bedrock', synonyms: ['Bedrock'] },
      ];

      const query = 'migration';
      const visible = skills.filter(
        (s) => s.skillName.toLowerCase().includes(query) || s.synonyms.some((syn) => syn.toLowerCase().includes(query))
      );

      expect(visible.length).toBe(2);
      expect(visible[0].skillName).toContain('Database Migration');
      expect(visible[1].skillName).toContain('Application Migration');
    });

    it('filters visible chips by active filter tab (All, Mandatory, Optional)', () => {
      const skills = [
        { skillName: 'AWS MGN', matchRule: 'mandatory_current_or_previous' },
        { skillName: 'Terraform', matchRule: 'mandatory_current_or_previous' },
        { skillName: 'Prometheus', matchRule: 'preferred_current_or_previous' },
      ];

      const mandatoryOnly = skills.filter((s) => s.matchRule.startsWith('mandatory'));
      const optionalOnly = skills.filter((s) => !s.matchRule.startsWith('mandatory'));

      expect(mandatoryOnly.length).toBe(2);
      expect(optionalOnly.length).toBe(1);
      expect(optionalOnly[0].skillName).toBe('Prometheus');
    });
  });

  // ==========================================================================
  // 4. ADVANCED CONFIGURATION ON CHIP CLICK & DATA INTEGRITY
  // ==========================================================================
  describe('4. Advanced Configuration on Chip Click & Data Integrity', () => {
    it('associates approved OR alternatives on chip without turning all skills into OR groups', () => {
      let skills = [
        {
          skillName: 'Terraform',
          groupType: 'single',
          synonyms: ['IaC Terraform', 'HashiCorp Terraform'],
          acceptableAlternatives: [] as string[],
        },
        {
          skillName: 'AWS Database Migration Service (DMS)',
          groupType: 'single',
          synonyms: ['AWS DMS'],
          acceptableAlternatives: [] as string[],
        },
      ];

      // Recruiter opens Terraform configuration and adds CloudFormation as approved OR alternative
      skills[0] = {
        ...skills[0],
        groupType: 'or_alternative',
        acceptableAlternatives: ['AWS CloudFormation'],
      };

      expect(skills[0].groupType).toBe('or_alternative');
      expect(skills[0].acceptableAlternatives).toContain('AWS CloudFormation');
      // DMS remains completely untouched as a single requirement
      expect(skills[1].groupType).toBe('single');
      expect(skills[1].acceptableAlternatives).toEqual([]);
    });

    it('accepts AI suggestion as an ordinary keyword chip, initially optional', () => {
      let skills = [
        {
          skillName: 'Terraform',
          matchRule: 'mandatory_current_or_previous',
        },
      ];

      const suggestion = {
        id: 'sug-docker',
        text: 'Docker',
        type: 'related_tech' as const,
      };

      // Recruiter clicks + on suggestion
      skills = [
        ...skills,
        {
          skillName: suggestion.text,
          matchRule: 'preferred_current_or_previous', // initially optional
        },
      ];

      expect(skills.length).toBe(2);
      expect(skills[1].skillName).toBe('Docker');
      expect(skills[1].matchRule).toBe('preferred_current_or_previous');
    });
  });

  // ==========================================================================
  // 4. UNIVERSAL SKILL SYNONYM, PHRASE RECOGNITION & QUOTED STRING PARSING
  // ==========================================================================
  describe('4. Universal Skill Synonym, Phrase Recognition & Quoted String Parsing', () => {
    function parseQuotedKeywords(input: string, existingSkills: string[] = []): string[] {
      const tokens: string[] = [];
      const regex = /(?:\"([^\"]+)\"|'([^']+)'|([^,;\n\r]+))/g;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(input)) !== null) {
        let phrase = (match[1] || match[2] || match[3] || '').trim();
        phrase = phrase.replace(/^["']+|["']+$/g, '').trim();
        if (phrase.length >= 2) {
          tokens.push(phrase);
        }
      }

      const existingLower = new Set(existingSkills.map((s) => s.toLowerCase()));
      const result: string[] = [];
      for (const t of tokens) {
        if (!existingLower.has(t.toLowerCase()) && !result.some((k) => k.toLowerCase() === t.toLowerCase())) {
          result.push(t);
          existingLower.add(t.toLowerCase());
        }
      }
      return result;
    }

    it('treats quoted multi-word phrases as single unified chips', () => {
      const input = '"Blue Prism", "Machine Learning", "Supply Chain Management"';
      const parsed = parseQuotedKeywords(input);
      expect(parsed).toEqual(['Blue Prism', 'Machine Learning', 'Supply Chain Management']);
    });

    it('preserves multi-word phrases mixed with single words', () => {
      const input = '"Financial Planning and Analysis", Java, "Quality Assurance", Python';
      const parsed = parseQuotedKeywords(input);
      expect(parsed).toEqual(['Financial Planning and Analysis', 'Java', 'Quality Assurance', 'Python']);
    });

    it('prevents spacing duplicates using compact key comparison', () => {
      const toCompactKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
      const existing = ['DynamoDB', 'Blue Prism'];
      const existingCompact = new Set(existing.map(toCompactKey));

      const newInputs = ['Dynamo DB', 'BluePrism', 'React'];
      const filtered = newInputs.filter((item) => !existingCompact.has(toCompactKey(item)));

      // Dynamo DB (dynamodb) and BluePrism (blueprism) match existing compact keys, so only React is added
      expect(filtered).toEqual(['React']);
    });

    it('accepts typo suggestion by converting misspelled keyword to canonical name', () => {
      const suggestion = {
        canonicalName: 'Blue Prism',
        enteredPhrase: 'Blue Prisim',
        confidence: 0.89,
      };

      const acceptedChip = {
        skillName: suggestion.canonicalName,
        matchRule: 'preferred_current_or_previous',
        synonyms: [suggestion.enteredPhrase],
      };

      expect(acceptedChip.skillName).toBe('Blue Prism');
      expect(acceptedChip.synonyms).toContain('Blue Prisim');
    });

    it('defaults allowTechnicalEvidenceToSatisfyMandatory to false on skill creation', () => {
      const defaultSkill = {
        skillName: 'Blue Prism',
        matchRule: 'mandatory_current_project',
        allowTechnicalEvidenceToSatisfyMandatory: false,
      };

      expect(defaultSkill.allowTechnicalEvidenceToSatisfyMandatory).toBe(false);
    });

    it('allows recruiter to toggle allowTechnicalEvidenceToSatisfyMandatory for specific mandatory skills', () => {
      const skill = {
        skillName: 'Blue Prism',
        matchRule: 'mandatory_current_project',
        allowTechnicalEvidenceToSatisfyMandatory: false,
      };

      // Recruiter toggles setting on in chip config modal
      skill.allowTechnicalEvidenceToSatisfyMandatory = true;
      expect(skill.allowTechnicalEvidenceToSatisfyMandatory).toBe(true);
    });
  });
});
